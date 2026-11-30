import fs from 'node:fs';
import path from 'node:path';

describe('Mobile Application Identity Contract', () => {
  const rootDir = process.cwd();
  const appConfigPath = path.join(rootDir, 'app.json');
  const docPath = path.join(rootDir, 'docs/architecture/mobile-application-identity.md');

  test('app.json has valid name, slug, scheme, bundleIdentifier, and package', () => {
    const appConfig = JSON.parse(fs.readFileSync(appConfigPath, 'utf8'));
    const expo = appConfig.expo;

    expect(expo.name).toBe('Creciendo');
    expect(expo.slug).toBe('creciendo-app');
    expect(expo.scheme).toBe('creciendo');
    expect(expo.extra?.eas?.projectId).toBe('fc16fdeb-cc82-41dd-8348-d8a108f5c312');

    const iosBundleId = expo.ios?.bundleIdentifier;
    expect(iosBundleId).toBe('com.creciendo.app');
    expect(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(iosBundleId)).toBe(true);

    const androidPackage = expo.android?.package;
    expect(androidPackage).toBe('com.creciendo.app');
    expect(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(androidPackage)).toBe(true);
  });

  test('identity documentation matches app.json configuration', () => {
    const docContent = fs.readFileSync(docPath, 'utf8');
    expect(docContent).toContain('com.creciendo.app');
    expect(docContent).toContain('Creciendo');
    expect(docContent).toContain('creciendo');
  });
});
