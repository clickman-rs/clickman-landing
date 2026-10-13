import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const archive = fileURLToPath(new URL('../vendor/clickman-js-0.1.1.tgz', import.meta.url));
const output = fileURLToPath(new URL('../public/sdk/', import.meta.url));
mkdirSync(output, { recursive: true });
for (const file of ['clickman.js', 'clickman.global.js']) {
  writeFileSync(`${output}${file}`, execFileSync('tar', ['-xOf', archive, `package/dist/${file}`]));
}
copyFileSync(archive, `${output}clickman-js-0.1.1.tgz`);
