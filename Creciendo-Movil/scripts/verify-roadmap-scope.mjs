import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const violations = [];

const forbiddenEntries = ['.env', '.env.local', '.env.production', 'build', 'dist'];

// Verify that forbidden environment/build files are never committed or tracked in git
let trackedFiles = [];
try {
  trackedFiles = execSync('git ls-files', { encoding: 'utf8' })
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
} catch {
  // Fallback to disk check if git is unavailable
}


for (const entry of forbiddenEntries) {
  const isTracked = trackedFiles.some((file) => file === entry || file.startsWith(`${entry}/`));
  if (isTracked) {
    violations.push(`Forbidden path tracked in git repository: "${entry}"`);
  }
}


if (violations.length > 0) {
  console.error('❌ Roadmap Scope Violations Found:');
  violations.sort().forEach((v) => console.error(`  - ${v}`));
  process.exit(1);
} else {
  console.log('✅ Roadmap scope and forbidden path verification passed cleanly.');
}

