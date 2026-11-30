import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const appDir = path.join(ROOT, 'src/app');
const violations = [];

function scanRoutes(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const relPath = path.relative(ROOT, fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      scanRoutes(fullPath);
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      const content = fs.readFileSync(fullPath, 'utf8');

      if (content.includes('@supabase/supabase-js')) {
        violations.push(`Route contains direct Supabase import: ${relPath}`);
      }
      if (content.includes('async-storage')) {
        violations.push(`Route contains direct storage import: ${relPath}`);
      }
      if (content.includes('fetch(')) {
        violations.push(`Route contains direct fetch call: ${relPath}`);
      }
    }
  }
}

scanRoutes(appDir);

if (violations.length > 0) {
  console.error('❌ Thin Routes Architecture Violations Found:');
  violations.sort().forEach((v) => console.error(`  - ${v}`));
  process.exit(1);
} else {
  console.log('✅ Thin routes architecture verification passed with zero violations.');
}
