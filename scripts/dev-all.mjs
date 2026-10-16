#!/usr/bin/env node
/**
 * One command to run everything:  pnpm start:all   (or double-click start.bat on Windows)
 *
 * It does, in order, only what is needed:
 *   1. creates .env (with a fresh random JWT secret) if missing
 *   2. installs dependencies if node_modules is missing
 *   3. starts the Postgres container and waits until it accepts connections
 *   4. builds the shared packages + API (cached, so it is fast after the first time)
 *   5. applies database migrations and seeds the templates (both safe to repeat)
 *   6. starts the API, the preview app and the dashboard together, with prefixed logs
 * Press Ctrl+C once to stop all three apps.
 */
import { execSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);

const isWin = process.platform === 'win32';
const c = (code, s) => `\x1b[${code}m${s}\x1b[0m`;
const step = (n, text) => console.log(`\n${c('36;1', `[${n}/6]`)} ${text}`);
const fail = (msg) => {
  console.error(`\n${c('31;1', 'x')} ${msg}\n`);
  process.exit(1);
};

/** Runs a command, streaming its output; exits with a clear message if it fails. */
function run(cmd, what) {
  try {
    execSync(cmd, { stdio: 'inherit', cwd: root, env: process.env });
  } catch {
    fail(`${what} failed (the command was: ${cmd}). Scroll up for the error.`);
  }
}
const quiet = (cmd) => {
  try {
    execSync(cmd, { stdio: 'pipe', cwd: root });
    return true;
  } catch {
    return false;
  }
};

// The npm global folder (where pnpm lives) is often missing from PATH on Windows: add it for this run.
if (isWin && process.env.APPDATA) {
  const npmDir = path.join(process.env.APPDATA, 'npm');
  if (!process.env.PATH?.toLowerCase().includes(npmDir.toLowerCase())) process.env.PATH = `${process.env.PATH};${npmDir}`;
}
if (!quiet('pnpm --version')) {
  fail('pnpm was not found. Install it once with:  npm install -g pnpm@9.12.0   (then run this again)');
}

// 1 ---------------------------------------------------------------------------------------------
step(1, 'Checking configuration (.env)');
if (!existsSync('.env')) {
  if (!existsSync('.env.example')) fail('.env.example is missing.');
  copyFileSync('.env.example', '.env');
  const secret = randomBytes(48).toString('base64url');
  writeFileSync('.env', readFileSync('.env', 'utf8').replace(/JWT_ACCESS_SECRET="[^"]*"/, `JWT_ACCESS_SECRET="${secret}"`));
  console.log('  created .env with a new random JWT secret');
} else {
  console.log('  .env found');
}

// 2 ---------------------------------------------------------------------------------------------
step(2, 'Dependencies');
if (!existsSync('node_modules')) run('pnpm install', 'Installing dependencies');
else console.log('  already installed (run "pnpm install" yourself after pulling new code)');

// 3 ---------------------------------------------------------------------------------------------
step(3, 'Database (Docker + Postgres)');
if (!quiet('docker info')) fail('Docker is not running. Start Docker Desktop, wait until it says "running", then run this again.');
run('docker compose up -d postgres', 'Starting Postgres');
process.stdout.write('  waiting for Postgres');
let ready = false;
for (let i = 0; i < 60 && !ready; i++) {
  ready = quiet('docker exec website-platform-db pg_isready -U postgres');
  if (!ready) {
    process.stdout.write('.');
    await new Promise((r) => setTimeout(r, 1000));
  }
}
console.log(ready ? ' ready' : '');
if (!ready) fail('Postgres did not become ready in 60 seconds. Check Docker Desktop.');

// Is anything already using our ports? (a previous run still open, or another project)
const PORTS = { 4000: 'API', 3001: 'preview app', 3100: 'dashboard' };
const busy = (port) =>
  new Promise((resolve) => {
    const s = net.connect({ port, host: '127.0.0.1' });
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('error', () => resolve(false));
  });
for (const [port, name] of Object.entries(PORTS)) {
  if (await busy(Number(port))) {
    fail(`Port ${port} (${name}) is already in use. Close the other terminal that is running this project, or stop whatever uses port ${port}.`);
  }
}

// 4 ---------------------------------------------------------------------------------------------
step(4, 'Building shared packages and the API (cached after the first run)');
run('pnpm exec turbo run build --filter=@website-platform/api', 'Build');

// 5 ---------------------------------------------------------------------------------------------
step(5, 'Database migrations and template seed');
run('pnpm --filter @website-platform/database migrate:deploy', 'Applying migrations');
run('pnpm db:seed', 'Seeding templates');

// 6 ---------------------------------------------------------------------------------------------
step(6, 'Starting the API, the preview app and the dashboard');
const apps = [
  ['api', '34', 'pnpm --filter @website-platform/api dev'],
  ['preview', '35', 'pnpm --filter @website-platform/website-runtime dev'],
  ['dashboard', '32', 'pnpm --filter @website-platform/platform dev'],
];
const children = apps.map(([name, color, cmd]) => {
  const child = spawn(cmd, { shell: true, cwd: root, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
  const tag = c(color, `[${name}]`.padEnd(12));
  const pipe = (stream) => {
    let buf = '';
    stream.on('data', (d) => {
      buf += d.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() ?? '';
      for (const l of lines) if (l.trim()) console.log(`${tag} ${l}`);
    });
  };
  pipe(child.stdout);
  pipe(child.stderr);
  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.log(`${tag} exited with code ${code}`);
      shutdown(code ?? 1);
    }
  });
  return child;
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n${c('33;1', 'Stopping all apps...')}`);
  for (const ch of children) {
    try {
      if (isWin) execSync(`taskkill /pid ${ch.pid} /T /F`, { stdio: 'ignore' });
      else ch.kill('SIGTERM');
    } catch { /* already gone */ }
  }
  setTimeout(() => process.exit(code), 500);
}
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

// Announce when everything is reachable.
const waitFor = async (port) => {
  for (let i = 0; i < 180; i++) {
    if (await busy(port)) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
};
const up = await Promise.all(Object.keys(PORTS).map((p) => waitFor(Number(p))));
if (up.every(Boolean)) {
  console.log(`\n${c('32;1', 'Everything is running.')}`);
  console.log(`  Dashboard:   ${c('1', 'http://localhost:3100')}`);
  console.log(`  API health:  http://localhost:4000/api/health`);
  console.log(`  Press Ctrl+C to stop.\n`);
  if (process.argv.includes('--open')) {
    try { execSync(isWin ? 'start "" http://localhost:3100' : 'open http://localhost:3100', { stdio: 'ignore', shell: true }); } catch { /* ignore */ }
  }
}
