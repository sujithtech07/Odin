const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const source = path.dirname(require.resolve('pyodide/package.json'));
const manifest = require('./runtime-sha256.json');
for (const [name, digest] of Object.entries(manifest)) {
  const bytes = fs.readFileSync(path.join(source, name));
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== digest) {
    throw Error('Unexpected runtime file: ' + name);
  }
  fs.writeFileSync(path.join('dist', 'python', name), bytes);
}
