import React from 'react';
import { renderMobile } from '../../../test/render';
import { CountryOfCareScreenScreen } from './CountryOfCareScreenScreen';
import { PrivacyConsentScreenScreen } from './PrivacyConsentScreenScreen';
import { CareSpaceChoiceScreenScreen } from './CareSpaceChoiceScreenScreen';
import { CreateCareSpaceScreenScreen } from './CreateCareSpaceScreenScreen';
import { GuardianRelationshipScreenScreen } from './GuardianRelationshipScreenScreen';
import { ChildIdentityScreenScreen } from './ChildIdentityScreenScreen';
import { BirthDateScreenScreen } from './BirthDateScreenScreen';
import { ReferenceSexScreenScreen } from './ReferenceSexScreenScreen';
import { PrematurityQuestionScreenScreen } from './PrematurityQuestionScreenScreen';
import { GestationalAgeScreenScreen } from './GestationalAgeScreenScreen';
import { AllergiesScreenScreen } from './AllergiesScreenScreen';
import { ReviewScreenScreen } from './ReviewScreenScreen';

describe('five onboarding phases follow the actual route order', () => {
  test.each([
    ['country', <CountryOfCareScreenScreen key="country" />, 1, 10],
    ['privacy', <PrivacyConsentScreenScreen key="privacy" />, 1, 20],
    ['care-space choice', <CareSpaceChoiceScreenScreen key="space-choice" />, 2, 30],
    ['care-space name', <CreateCareSpaceScreenScreen key="space-name" />, 2, 40],
    ['relationship', <GuardianRelationshipScreenScreen key="relationship" />, 2, 45],
    ['identity', <ChildIdentityScreenScreen key="identity" identityOnly />, 2, 50],
    ['birth', <BirthDateScreenScreen key="birth" />, 3, 55],
    ['reference sex', <ReferenceSexScreenScreen key="sex" />, 3, 60],
    ['prematurity', <PrematurityQuestionScreenScreen key="prematurity" />, 4, 75],
    ['optional gestational age', <GestationalAgeScreenScreen key="gestation" />, 4, 80],
    ['allergies', <AllergiesScreenScreen key="allergies" />, 4, 85],
    ['review', <ReviewScreenScreen key="review" />, 5, 100],
  ] as const)('%s displays its phase and forward progress', async (_name, screen, phase, percent) => {
    const view = await renderMobile(screen);
    expect(view.getByText(`PASO ${phase} DE 5`)).toBeTruthy();
    expect(view.getByText(`${percent}% completado`)).toBeTruthy();
  });

  test.each([
    ['identity', <ChildIdentityScreenScreen key="sibling-identity" identityOnly step={1} progressPercent={20} />, 1, 20],
    ['birth', <BirthDateScreenScreen key="sibling-birth" step={2} progressPercent={40} />, 2, 40],
    ['allergies', <AllergiesScreenScreen key="sibling-allergies" step={3} progressPercent={75} />, 3, 75],
    ['care context', <CountryOfCareScreenScreen key="sibling-context" step={4} progressPercent={80} />, 4, 80],
  ] as const)('preserves the add-child phase override for %s', async (_name, screen, phase, percent) => {
    const view = await renderMobile(screen);
    expect(view.getByText(`PASO ${phase} DE 5`)).toBeTruthy();
    expect(view.getByText(`${percent}% completado`)).toBeTruthy();
  });
});
