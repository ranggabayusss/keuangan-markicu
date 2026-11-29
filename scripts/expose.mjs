import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';

const mode = process.argv[2] || 'localtunnel';
const port = Number(process.env.PORT) || 5173;
const localUrl = `http://127.0.0.1:${port}`;
const rootDir = process.cwd();
const isWin = process.platform === 'win32';
const npmBin = isWin ? 'npm.cmd' : 'npm';
const npxBin = isWin ? 'npx.cmd' : 'npx';

function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const ping = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timed out waiting for Vite server at ${url}`));
          return;
        }
        setTimeout(ping, 350);
      });
    };
    ping();
  });
}

function hasBinary(cmd) {
  const res = spawnSync(cmd, ['--version'], { stdio: 'pipe', shell: isWin });
  return res.status === 0;
}

async function main() {
  if (mode === 'ngrok' && !hasBinary('ngrok')) {
    console.error('\n[Markicu Expose] `ngrok` CLI not found in PATH.');
    console.error('Install ngrok from https://ngrok.com/download or via winget:');
    console.error('  winget install --id Ngrok.Ngrok\n');
    process.exit(1);
  }

  console.log(`[Markicu Expose] Starting local Vite server on http://localhost:${port}...`);
  const devProc = spawn(npmBin, ['run', 'dev'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: isWin,
  });

  let tunnelProc = null;

  const cleanup = (signal) => {
    console.log(`\n[Markicu Expose] Stopping processes (${signal})...`);
    if (tunnelProc && !tunnelProc.killed) tunnelProc.kill('SIGTERM');
    if (!devProc.killed) devProc.kill('SIGTERM');
    process.exit(0);
  };

  process.on('SIGINT', () => cleanup('SIGINT'));
  process.on('SIGTERM', () => cleanup('SIGTERM'));

  await waitForServer(localUrl);
  console.log(`[Markicu Expose] Vite ready. Launching ${mode} tunnel on port ${port}...`);

  if (mode === 'ngrok') {
    tunnelProc = spawn('ngrok', ['http', String(port)], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: isWin,
    });
  } else {
    tunnelProc = spawn(npxBin, ['--yes', 'localtunnel', '--port', String(port)], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: isWin,
    });
  }

  tunnelProc.on('exit', (code) => {
    if (!devProc.killed) devProc.kill('SIGTERM');
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error('[Markicu Expose] Error:', err);
  process.exit(1);
});
