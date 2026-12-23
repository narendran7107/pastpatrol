const { spawn } = require('child_process');
const path = require('path');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function run(label, cwd, color) {
  const proc = spawn(npmCmd, ['run', 'dev'], {
    cwd,
    stdio: 'pipe',
    shell: isWin,
  });

  const prefix = `\x1b[${color}m[${label}]\x1b[0m `;
  proc.stdout.on('data', (chunk) => {
    chunk
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => process.stdout.write(`${prefix}${line}\n`));
  });
  proc.stderr.on('data', (chunk) => {
    chunk
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => process.stderr.write(`${prefix}${line}\n`));
  });
  proc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`${prefix}exited with code ${code}`);
    }
  });
  return proc;
}

const root = path.resolve(__dirname, '..');
const server = run('SERVER', path.join(root, 'server'), '32');
const client = run('CLIENT', path.join(root, 'client'), '36');

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
