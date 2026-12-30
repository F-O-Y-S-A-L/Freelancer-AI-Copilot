const fs = require('node:fs');
const path = require('node:path');

const esmDir = path.resolve(__dirname, '..', 'dist', 'esm');

function resolveTarget(fileDir, specifier) {
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) {
    return specifier;
  }
  if (specifier.endsWith('.js') || specifier.endsWith('.json') || specifier.endsWith('.mjs')) {
    return specifier;
  }
  const abs = path.resolve(fileDir, specifier);
  if (fs.existsSync(`${abs}.js`)) {
    return `${specifier}.js`;
  }
  if (fs.existsSync(path.join(abs, 'index.js'))) {
    return `${specifier.replace(/\/$/, '')}/index.js`;
  }
  return `${specifier}.js`;
}

function processDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      processDir(full);
      continue;
    }
    if (!entry.name.endsWith('.js')) continue;

    const original = fs.readFileSync(full, 'utf8');
    const updated = original.replace(
      /(\b(?:from|import)\s+['"])(\.\.?\/[^'"]+)(['"])/g,
      (_match, prefix, spec, suffix) => `${prefix}${resolveTarget(dir, spec)}${suffix}`,
    );

    if (updated !== original) {
      fs.writeFileSync(full, updated, 'utf8');
    }
  }
}

if (!fs.existsSync(esmDir)) {
  console.error(`ESM build directory not found: ${esmDir}`);
  process.exit(1);
}

processDir(esmDir);
fs.writeFileSync(
  path.join(esmDir, 'package.json'),
  JSON.stringify({ type: 'module' }, null, 2),
);
