import fs from 'node:fs';
import path from 'node:path';

describe('Thin Routes Architecture Invariant', () => {
  const rootDir = process.cwd();
  const appDir = path.join(rootDir, 'src/app');

  test('src/app route files delegate to screen modules and contain no direct storage/network logic', () => {
    function scanRoutes(dirPath: string) {
      if (!fs.existsSync(dirPath)) return;
      const files = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const file of files) {
        const fullPath = path.join(dirPath, file.name);
        if (file.isDirectory()) {
          scanRoutes(fullPath);
        } else if (file.name.endsWith('.tsx') || file.name.endsWith('.ts')) {
          const content = fs.readFileSync(fullPath, 'utf8');

          // Routes should not import database libraries or perform raw storage access directly
          expect(content.includes('@supabase/supabase-js')).toBe(false);
          expect(content.includes('async-storage')).toBe(false);
          expect(content.includes('fetch(')).toBe(false);
        }
      }
    }

    scanRoutes(appDir);
  });
});
