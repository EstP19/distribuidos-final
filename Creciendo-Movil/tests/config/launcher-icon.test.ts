import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

test('uses the owner supplied artwork unchanged for iOS, Android and themed launcher icons', () => {
  const config = JSON.parse(fs.readFileSync('app.json', 'utf8')).expo;
  const icon = './assets/images/creciendo-launcher.png';
  expect(config.icon).toBe(icon);
  expect(config.ios.icon).toBe('./assets/creciendo.icon');
  expect(config.android.adaptiveIcon.foregroundImage).toBe(icon);
  expect(config.android.adaptiveIcon.monochromeImage).toBe(icon);
  expect(config.android.adaptiveIcon.backgroundImage).toBeUndefined();
  expect(config.android.adaptiveIcon.backgroundColor).toBe('#FFFFFF');
  expect(config.plugins).toContain('./plugins/with-creciendo-launcher.cjs');
  const bytes = fs.readFileSync(path.resolve(icon));
  expect(bytes.readUInt32BE(16)).toBe(3000);
  expect(bytes.readUInt32BE(20)).toBe(3000);
  const provenance = JSON.parse(fs.readFileSync('assets/creciendo-launcher.provenance.json', 'utf8'));
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(provenance.originalSha256);
  expect(provenance.originalSha256).toBe('a84081b186db36cfb573c008959dad297b57b135759d4680431f2ffde5319a7a');
  const svg = fs.readFileSync('assets/creciendo.icon/Assets/creciendo.svg', 'utf8');
  const encoded = svg.split('data:image/png;base64,')[1].split(String.fromCharCode(34))[0];
  const embedded = Buffer.from(encoded, 'base64');
  expect(embedded.equals(bytes)).toBe(true);
  expect(svg).toContain('x="112" y="112" width="800" height="800"');
  const composer = JSON.parse(fs.readFileSync('assets/creciendo.icon/icon.json', 'utf8'));
  expect(composer.groups[0].layers[0]['image-name']).toBe('creciendo.svg');
});
