import { execFileSync } from 'child_process';
import { readdirSync, statSync } from 'fs';
import { join } from 'path';

function collectJs(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...collectJs(full));
    else if (entry.endsWith('.js')) files.push(full);
  }
  return files;
}

for (const file of [...collectJs('src'), ...collectJs('scripts'), 'server.js', 'healthcheck.js']) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log('Syntax check passed');
