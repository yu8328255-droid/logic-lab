const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const wwwDir = path.join(rootDir, 'www');

const rootFiles = ['index.html', 'manifest.json'];
const dirsToCopy = ['css', 'js'];

function copyDirRecursive(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(wwwDir, { recursive: true });

let count = 0;
for (const file of rootFiles) {
  const src = path.join(rootDir, file);
  const dst = path.join(wwwDir, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required web asset: ${file}`);
  }
  fs.copyFileSync(src, dst);
  count++;
}

for (const dir of dirsToCopy) {
  const src = path.join(rootDir, dir);
  const dst = path.join(wwwDir, dir);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required asset directory: ${dir}`);
  }
  copyDirRecursive(src, dst);
  count++;
}

console.log(`Synced web assets (${rootFiles.length} root files, ${dirsToCopy.length} dirs) into www/`);
