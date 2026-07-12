import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const sourceDir = path.join(rootDir, '.vercel', 'output', 'static');
const targetDir = path.join(rootDir, 'dist');

if (!existsSync(sourceDir)) {
  console.error(`Static build output not found at ${sourceDir}`);
  process.exit(1);
}

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
cpSync(sourceDir, targetDir, { recursive: true });

function collectFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = collectFiles(targetDir).map((file) => path.relative(targetDir, file).replace(/\\/g, '/'));
const entryJs = files.find((file) => file.endsWith('.js') && file.includes('index')) ?? files.find((file) => file.endsWith('.js'));
const entryCss = files.find((file) => file.endsWith('.css') && file.includes('styles')) ?? files.find((file) => file.endsWith('.css'));

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Crestora Bank</title>
    <meta name="description" content="Crestora Bank banking website" />
    ${entryJs ? `<script type="module" src="/${entryJs}"></script>` : ''}
    ${entryCss ? `<link rel="stylesheet" href="/${entryCss}" />` : ''}
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;

writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
console.log(`Created dist from ${sourceDir}`);
