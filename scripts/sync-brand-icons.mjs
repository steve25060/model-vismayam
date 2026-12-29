import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataPath = path.join(__dirname, 'brand-icons-data.json');
const assets = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const writePng = (relPath, b64) => {
  const target = path.join(rootDir, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, Buffer.from(b64, 'base64'));
};

writePng('public/vismayam-logo.png', assets.logo192);
writePng('public/icon-192.png', assets.logo192);
writePng('public/favicon-48x48.png', assets.fav48);
writePng('public/favicon-96x96.png', assets.fav96);
writePng('public/apple-touch-icon.png', assets.apple180);
writePng('public/icon-512.png', assets.icon512);

const collegePath = path.join(__dirname, 'college-logos-data.json');
if (fs.existsSync(collegePath)) {
  const college = JSON.parse(fs.readFileSync(collegePath, 'utf8'));
  writePng('public/model-college-logo.png', college.modelCollege);
  writePng('public/ksd-logo.png', college.ksd);
}

// Build standard PNG-in-ICO 48x48 favicon.ico from favicon-48x48.png
const png48 = Buffer.from(assets.fav48, 'base64');
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
icoHeader.writeUInt8(48, 6);
icoHeader.writeUInt8(48, 7);
icoHeader.writeUInt8(0, 8);
icoHeader.writeUInt8(0, 9);
icoHeader.writeUInt16LE(1, 10);
icoHeader.writeUInt16LE(32, 12);
icoHeader.writeUInt32LE(png48.length, 14);
icoHeader.writeUInt32LE(22, 18);
fs.writeFileSync(path.join(rootDir, 'public/favicon.ico'), Buffer.concat([icoHeader, png48]));

// Build SVG favicon wrapping the crisp 96x96 PNG
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><image href="data:image/png;base64,${assets.fav96}" width="96" height="96"/></svg>\n`;
fs.writeFileSync(path.join(rootDir, 'public/favicon.svg'), svg, 'utf8');
