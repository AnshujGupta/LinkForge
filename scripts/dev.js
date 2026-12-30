import { spawn } from 'node:child_process';

function run(directory, entry) {
  return spawn(process.execPath, [entry], {
    cwd: new URL(`../${directory}/`, import.meta.url),
    stdio: 'inherit',
  });
}

const api = run('server', 'src/index.js');
const web = run('web', 'node_modules/vite/bin/vite.js');

function stop(exitCode) {
  if (process.exitCode !== undefined) return;
  process.exitCode = exitCode;
  api.kill();
  web.kill();
}

for (const child of [api, web]) {
  child.once('exit', code => stop(code ?? 1));
  child.once('error', error => {
    console.error(error.message);
    stop(1);
  });
}

process.once('SIGINT', () => stop(0));
process.once('SIGTERM', () => stop(0));
