// Linux tanpa layar: jalankan ulang lewat xvfb-run bila ada. Mesa llvmpipe terukur 4 sampai 5 kali lebih cepat daripada SwiftShader bawaan.
import { spawnSync } from 'node:child_process';
if (process.platform === 'linux' && !process.env.DISPLAY && !process.env.DIORAMA_X && spawnSync('xvfb-run', ['--help']).status === 0) {
  const r = spawnSync('xvfb-run', ['-a', '-s', '-screen 0 64x64x24', process.execPath, ...process.execArgv, ...process.argv.slice(1)], {
    stdio: 'inherit',
    env: { ...process.env, DIORAMA_X: '1' },
  });
  process.exit(r.status ?? 1);
}
