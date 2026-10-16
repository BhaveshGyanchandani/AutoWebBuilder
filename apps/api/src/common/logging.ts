/** Credentials never reach the logs (docs/SECURITY.md "Logging"). Request bodies are not logged at all. */
export const LOG_REDACT = {
  paths: [
    'req.headers.authorization',
    'req.headers.cookie',
    'res.headers["set-cookie"]',
    'req.body.password',
    '*.password',
    '*.passwordHash',
    '*.accessToken',
    '*.refreshToken',
  ],
  censor: '[redacted]',
};
