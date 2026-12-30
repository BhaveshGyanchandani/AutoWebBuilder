// Runs in every Jest worker before the test file: point the app at the isolated test DB.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/website_platform_test?schema=public';
// Never the .env value: that may be a real database.
process.env.DATABASE_URL_UNPOOLED = process.env.DATABASE_URL;
process.env.JWT_ACCESS_SECRET = 'test-secret-test-secret-test-secret-123456';
process.env.LOG_LEVEL = 'silent';
process.env.RATE_LIMIT_GLOBAL_PER_MIN = '100000';
process.env.RATE_LIMIT_AUTH_PER_MIN = '100000';
process.env.MAX_WEBSITES_PER_TENANT = '20';
process.env.RATE_LIMIT_AI_PER_MIN = '100000';
process.env.RATE_LIMIT_CHECKOUT_PER_MIN = '100000';
process.env.RATE_LIMIT_DEPLOY_PER_MIN = '100000';
process.env.SUBDOMAIN_BASE = 'localhost';
process.env.API_URL = 'http://localhost:4000';
process.env.DEPLOY_PROVIDER = 'local';
