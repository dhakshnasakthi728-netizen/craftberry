// CRAFTBERRY - Run the Vite web app and local API together (zero extra dependencies)

import { spawn, spawnSync } from 'node:child_process';

const children = [];
let shuttingDown = false;

function prefixLines(stream, target, label) {
  let buffer = '';
  const prefix = `[${label}] `;
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) target.write(`${prefix}${line}\n`);
  });
  stream.on('end', () => {
    if (buffer) target.write(`${prefix}${buffer}\n`);
  });
}

function killChild(child) {
  if (!child || child.exitCode !== null) return;
  try {
    if (process.platform === 'win32') {
      // Terminate npm.cmd and its descendant node processes on Windows.
      spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  } catch {
    // Child already exited.
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) killChild(child);
  if (code !== 0) process.exitCode = code;
  setTimeout(() => process.exit(process.exitCode || 0), 300).unref();
}

function start(label, script) {
  const child = spawn('npm', ['run', script], {
    cwd: process.cwd(),
    env: process.env,
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
  });
  children.push(child);

  prefixLines(child.stdout, process.stdout, label);
  prefixLines(child.stderr, process.stderr, label);

  child.on('error', (error) => {
    process.stderr.write(`[${label}] failed to start: ${error.message}\n`);
    shutdown(1);
  });
  child.on('exit', (code, signal) => {
    process.stdout.write(`[${label}] stopped (${signal || code})\n`);
    if (!shuttingDown) shutdown(code ?? 0);
  });
  return child;
}

console.log('[dev] Starting CRAFTBERRY web + API...');
start('web', 'dev:web');
start('api', 'dev:api');

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
process.on('exit', () => {
  for (const child of children) killChild(child);
});
