import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('country of care onboarding route', () => {
  test('does not navigate through a duplicate timezone screen', () => {
    const source = readFileSync(resolve(__dirname, '../../app/(onboarding)/country-of-care.tsx'), 'utf8');

    expect(source).not.toContain("'/(onboarding)/timezone'");
    expect(source).toContain("'/(onboarding)/privacy-consent'");
  });
});
