import { copyFileSync, mkdirSync } from 'node:fs';
const target = '../static/three/';
mkdirSync(target, { recursive: true });
for (const file of ['build/three.module.min.js', 'build/three.core.min.js', 'LICENSE']) {
  copyFileSync('node_modules/three/' + file, target + file.split('/').pop());
}
