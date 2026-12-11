// FORJA VTS: ofuscación militar post-build de dist/assets/*.js
import fs from 'fs';
import path from 'path';
import JavaScriptObfuscator from 'javascript-obfuscator';

const dir = path.resolve('dist/assets');
if (!fs.existsSync(dir)) {
  console.error('No existe dist/assets; ejecuta vite build primero');
  process.exit(1);
}
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
for (const f of files) {
  const p = path.join(dir, f);
  const src = fs.readFileSync(p, 'utf8');
  const res = JavaScriptObfuscator.obfuscate(src, {
    compact: true,
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 0.9,
    deadCodeInjection: true,
    deadCodeInjectionThreshold: 0.6,
    debugProtection: true,
    selfDefending: true,
    stringArray: true,
    stringArrayEncoding: ['rc4'],
    stringArrayThreshold: 1,
    identifierNamesGenerator: 'hexadecimal',
    renameGlobals: true,
  });
  fs.writeFileSync(p, res.getObfuscatedCode(), 'utf8');
  console.log(`ofuscado: ${f} (${(src.length / 1e6).toFixed(2)} MB -> ${(res.getObfuscatedCode().length / 1e6).toFixed(2)} MB)`);
}
