import fs from 'node:fs';
import path from 'node:path';

describe('Development Build Configuration Contract', () => {
  const rootDir = process.cwd();

  test('eas.json separates development from signed store builds and uses remote build versions', () => {
    const easPath = path.join(rootDir, 'eas.json');
    expect(fs.existsSync(easPath)).toBe(true);

    const easConfig = JSON.parse(fs.readFileSync(easPath, 'utf8'));
    expect(easConfig.build?.development).toBeDefined();
    expect(easConfig.build?.development?.developmentClient).toBe(true);
    expect(easConfig.build?.development?.distribution).toBe('internal');
    expect(easConfig.cli?.appVersionSource).toBe('remote');
    expect(easConfig.build?.production).toEqual(expect.objectContaining({
      distribution: 'store', environment: 'production', autoIncrement: true,
    }));
    expect(easConfig.build?.production?.developmentClient).not.toBe(true);
    expect(easConfig.submit?.production?.ios?.ascAppId).toBe('6823768635');
    expect(easConfig.submit?.production?.android).toEqual({ track: 'internal', releaseStatus: 'draft' });
    expect(JSON.stringify(easConfig.build?.production)).not.toMatch(/ngrok|localhost/);
    expect(easConfig.build?.['registration-test']).toEqual(expect.objectContaining({
      extends: 'production', distribution: 'internal', autoIncrement: false,
      android: { buildType: 'apk' },
    }));
  });

  test('package.json includes expo-dev-client and start:dev-client script', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    expect(pkg.dependencies?.['expo-dev-client']).toBeDefined();
    expect(pkg.scripts?.['start:dev-client']).toBe('expo start --dev-client');
  });
});
