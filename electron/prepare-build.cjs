const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const stage = path.join(root, '.expo', 'windows-package');
fs.mkdirSync(stage, { recursive: true });
for (const entry of ['electron/main.mjs', 'web-build', 'assets/icon.ico', 'node_modules/electron-serve']) {
  const target = path.join(stage, entry);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(path.join(root, entry), target, { recursive: true });
}
const electronVersion = require('electron/package.json').version;
const serveVersion = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/electron-serve/package.json'), 'utf8')).version;
fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify({
  name: 'my-notes-are-mine', version: '1.0.0', description: 'Aplicativo de notas',
  main: 'electron/main.mjs', dependencies: { 'electron-serve': serveVersion },
}, null, 2));
fs.writeFileSync(path.join(stage, 'electron-builder.json'), JSON.stringify({
  appId: 'com.matheus.blocodenotas',
  productName: 'My Notes are Mine',
  electronVersion,
  electronDist: path.join(root, 'node_modules', 'electron', 'dist'),
  npmRebuild: false,
  directories: { output: path.join(root, 'dist-electron-release') },
  files: ['electron/main.mjs', 'web-build/**/*', 'package.json'],
  win: { icon: 'assets/icon.ico', target: 'nsis' },
}, null, 2));
