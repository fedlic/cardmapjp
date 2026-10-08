import { spawn } from 'node:child_process';
import { createServer } from 'node:http';

const HOST = '127.0.0.1';
const SENSITIVE_ENV_KEYS = [
  'ANTHROPIC_API_KEY',
  'CRON_SECRET',
  'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY',
  'X_ACCESS_TOKEN',
  'X_ACCESS_TOKEN_SECRET',
  'X_API_KEY',
  'X_API_KEY_SECRET',
];

if (process.env.VERCEL_ENV === 'production') {
  throw new Error('The CI mock build must never run as a production deployment.');
}

let readCount = 0;
let rejectedRequestCount = 0;
const server = createServer((request, response) => {
  const requestUrl = new URL(request.url ?? '/', `http://${HOST}`);

  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Content-Type', 'application/json');

  if (requestUrl.pathname.startsWith('/rest/v1/')) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      rejectedRequestCount += 1;
      response.statusCode = 405;
      response.end(JSON.stringify({ error: 'CI mock is read-only' }));
      return;
    }

    readCount += 1;
    response.statusCode = 200;
    response.setHeader('Content-Range', '*/0');
    response.end(request.method === 'HEAD' ? undefined : '[]');
    return;
  }

  rejectedRequestCount += 1;
  response.statusCode = 404;
  response.end(JSON.stringify({ error: 'Unknown CI mock endpoint' }));
});

await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, HOST, resolve);
});

const address = server.address();
if (!address || typeof address === 'string') {
  server.close();
  throw new Error('Failed to start the CI mock server.');
}

const buildEnv = { ...process.env };
for (const key of SENSITIVE_ENV_KEYS) delete buildEnv[key];

Object.assign(buildEnv, {
  ADMIN_PASSWORD: 'ci-only-not-a-secret',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'ci-only-anon-key-not-a-secret',
  NEXT_PUBLIC_SUPABASE_URL: `http://${HOST}:${address.port}`,
  SUPABASE_SERVICE_ROLE_KEY: 'ci-only-service-key-not-a-secret',
});

console.log('Running a non-deployable production build against an empty, read-only local Supabase mock.');

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const child = spawn(npmCommand, ['run', 'build'], {
  env: buildEnv,
  stdio: 'inherit',
});

const exitCode = await new Promise((resolve, reject) => {
  child.once('error', reject);
  child.once('exit', (code, signal) => {
    if (signal) {
      reject(new Error(`Build terminated by signal ${signal}.`));
      return;
    }
    resolve(code ?? 1);
  });
}).finally(
  () =>
    new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    })
);

console.log(`CI mock served ${readCount} read-only Supabase requests.`);
if (rejectedRequestCount > 0) {
  console.error(`CI mock rejected ${rejectedRequestCount} unexpected requests.`);
}
if (readCount === 0) {
  console.error('CI build did not exercise the Supabase mock.');
}

process.exitCode =
  exitCode === 0 && readCount > 0 && rejectedRequestCount === 0 ? 0 : 1;
