import fs from 'node:fs';
import path from 'node:path';

describe('App platform configuration', () => {
  const rootDir = process.cwd();

  test('enables iOS and Android plus the local Metro web export', () => {
    const { expo } = JSON.parse(fs.readFileSync(path.join(rootDir, 'app.json'), 'utf8'));
    expect(expo.platforms).toEqual(['ios', 'android', 'web']);
    expect(expo.web).toEqual({ bundler: 'metro', output: 'single' });
  });

  test('keeps the renderer versions aligned and exposes both web launch modes', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('creciendo');
    expect(pkg.dependencies['react-dom']).toBe(pkg.dependencies.react);
    expect(pkg.dependencies['react-native-web']).toEqual(expect.any(String));
    expect(pkg.scripts.web).toEqual(expect.any(String));
    expect(pkg.scripts['web:build']).toEqual(expect.any(String));
    expect(pkg.scripts['web:serve']).toEqual(expect.any(String));
  });
});
