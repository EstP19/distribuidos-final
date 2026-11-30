import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { getSupabaseClient } from '../modules/platform/supabase-client';

const AI_CONSENT_STORAGE_KEY = '@creciendo_ai_consent_accepted_v1';
const TERMS_CONSENT_STORAGE_KEY = '@creciendo_terms_consent_accepted_v1';
const PRIVACY_CONSENT_STORAGE_KEY = '@creciendo_privacy_consent_accepted_v1';

const TERMS_URL_STORAGE_KEY = '@creciendo_terms_url_cache';
const PRIVACY_URL_STORAGE_KEY = '@creciendo_privacy_url_cache';
const AI_POLICY_URL_STORAGE_KEY = '@creciendo_ai_policy_url_cache';

const DEFAULT_TERMS_URL = 'https://www.creciendo.com.co/legal/terminos';
const DEFAULT_PRIVACY_POLICY_URL = 'https://www.creciendo.com.co/legal/privacidad';
const DEFAULT_AI_POLICY_URL = 'https://www.creciendo.com.co/legal/terminos';

export class AIConsentService {
  private static cachedConsent: boolean | null = null;
  private static cachedTermsConsent: boolean | null = null;
  private static cachedPrivacyConsent: boolean | null = null;
  private static cachedTermsUrl: string | null = null;
  private static cachedPrivacyUrl: string | null = null;
  private static cachedAiPolicyUrl: string | null = null;
  private static listeners: Set<(accepted: boolean) => void> = new Set();

  /**
   * Suscribe a cambios del estado de consentimiento de IA en tiempo real
   */
  static subscribe(listener: (accepted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Sincroniza y consulta los 3 consentimientos desde Supabase cuando se inicia sesión o restaura
   */
  static async syncConsentsFromSupabase(targetUserId?: string): Promise<{
    aiConsentAccepted: boolean;
    termsAccepted: boolean;
    privacyAccepted: boolean;
  }> {
    try {
      const client = getSupabaseClient();
      const session = client.getSession() || (await client.restoreSession());
      const userId = targetUserId || session?.guardianId;

      if (userId && session?.accessToken) {
        const url = client.getUrl();
        const anonKey = client.getAnonKey();

        const res = await fetch(
          `${url}/rest/v1/guardian_profiles?user_id=eq.${userId}&select=ai_consent_accepted,terms_accepted,privacy_accepted&limit=1`,
          {
            headers: {
              'apikey': anonKey,
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
        );

        if (res.ok) {
          const rows = await res.json();
          if (rows && rows.length > 0) {
            const row = rows[0];
            const aiAccepted = typeof row.ai_consent_accepted === 'boolean' ? row.ai_consent_accepted : false;
            const termsAccepted = typeof row.terms_accepted === 'boolean' ? row.terms_accepted : true;
            const privacyAccepted = typeof row.privacy_accepted === 'boolean' ? row.privacy_accepted : true;

            this.cachedConsent = aiAccepted;
            this.cachedTermsConsent = termsAccepted;
            this.cachedPrivacyConsent = privacyAccepted;

            await AsyncStorage.setItem(AI_CONSENT_STORAGE_KEY, aiAccepted ? 'true' : 'false');
            await AsyncStorage.setItem(TERMS_CONSENT_STORAGE_KEY, termsAccepted ? 'true' : 'false');
            await AsyncStorage.setItem(PRIVACY_CONSENT_STORAGE_KEY, privacyAccepted ? 'true' : 'false');

            this.listeners.forEach((listener) => {
              try {
                listener(aiAccepted);
              } catch {}
            });

            return {
              aiConsentAccepted: aiAccepted,
              termsAccepted,
              privacyAccepted,
            };
          }
        }
      }
    } catch {}

    const [ai, terms, privacy] = await Promise.all([
      this.hasAcceptedAIConsent(),
      this.hasAcceptedTerms(),
      this.hasAcceptedPrivacy(),
    ]);

    return {
      aiConsentAccepted: ai,
      termsAccepted: terms,
      privacyAccepted: privacy,
    };
  }

  /**
   * Consulta el enlace dinámico de Términos y Condiciones almacenado en Supabase
   */
  static async getTermsAndConditionsUrl(): Promise<string> {
    if (this.cachedTermsUrl) {
      return this.cachedTermsUrl;
    }

    try {
      const localCached = await AsyncStorage.getItem(TERMS_URL_STORAGE_KEY);
      if (localCached) {
        this.cachedTermsUrl = localCached;
      }

      const client = getSupabaseClient();
      const url = client.getUrl();
      const anonKey = client.getAnonKey();

      const response = await fetch(
        `${url}/rest/v1/system_configurations?key=eq.terms_and_conditions_url&select=value&limit=1`,
        {
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${anonKey}`,
          },
        }
      );

      if (response.ok) {
        const rows = await response.json();
        if (rows && rows.length > 0 && rows[0].value) {
          this.cachedTermsUrl = rows[0].value;
          await AsyncStorage.setItem(TERMS_URL_STORAGE_KEY, rows[0].value);
          return rows[0].value;
        }
      }
    } catch {}

    return this.cachedTermsUrl || DEFAULT_TERMS_URL;
  }

  /**
   * Consulta el enlace dinámico de Política de Privacidad
   */
  static async getPrivacyPolicyUrl(): Promise<string> {
    if (this.cachedPrivacyUrl) {
      return this.cachedPrivacyUrl;
    }

    try {
      const localCached = await AsyncStorage.getItem(PRIVACY_URL_STORAGE_KEY);
      if (localCached) {
        this.cachedPrivacyUrl = localCached;
      }

      const client = getSupabaseClient();
      const url = client.getUrl();
      const anonKey = client.getAnonKey();

      const response = await fetch(
        `${url}/rest/v1/system_configurations?key=eq.privacy_policy_url&select=value&limit=1`,
        {
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${anonKey}`,
          },
        }
      );

      if (response.ok) {
        const rows = await response.json();
        if (rows && rows.length > 0 && rows[0].value) {
          this.cachedPrivacyUrl = rows[0].value;
          await AsyncStorage.setItem(PRIVACY_URL_STORAGE_KEY, rows[0].value);
          return rows[0].value;
        }
      }
    } catch {}

    return this.cachedPrivacyUrl || DEFAULT_PRIVACY_POLICY_URL;
  }

  /**
   * Consulta el enlace dinámico de Uso Educativo de IA
   */
  static async getAIEducationalPolicyUrl(): Promise<string> {
    if (this.cachedAiPolicyUrl) {
      return this.cachedAiPolicyUrl;
    }

    try {
      const localCached = await AsyncStorage.getItem(AI_POLICY_URL_STORAGE_KEY);
      if (localCached) {
        this.cachedAiPolicyUrl = localCached;
      }

      const client = getSupabaseClient();
      const url = client.getUrl();
      const anonKey = client.getAnonKey();

      const response = await fetch(
        `${url}/rest/v1/system_configurations?key=eq.ai_educational_policy_url&select=value&limit=1`,
        {
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${anonKey}`,
          },
        }
      );

      if (response.ok) {
        const rows = await response.json();
        if (rows && rows.length > 0 && rows[0].value) {
          this.cachedAiPolicyUrl = rows[0].value;
          await AsyncStorage.setItem(AI_POLICY_URL_STORAGE_KEY, rows[0].value);
          return rows[0].value;
        }
      }
    } catch {}

    return this.cachedAiPolicyUrl || DEFAULT_AI_POLICY_URL;
  }

  /**
   * Consulta el enlace en Supabase y abre Términos y Condiciones
   */
  static async openTermsAndConditions(): Promise<void> {
    try {
      const url = await this.getTermsAndConditionsUrl();
      const supported = await Linking.canOpenURL(url).catch(() => false);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(DEFAULT_TERMS_URL);
      }
    } catch {
      await Linking.openURL(DEFAULT_TERMS_URL).catch(() => {});
    }
  }

  /**
   * Consulta el enlace en Supabase y abre Política de Privacidad
   */
  static async openPrivacyPolicy(): Promise<void> {
    try {
      const url = await this.getPrivacyPolicyUrl();
      const supported = await Linking.canOpenURL(url).catch(() => false);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(DEFAULT_PRIVACY_POLICY_URL);
      }
    } catch {
      await Linking.openURL(DEFAULT_PRIVACY_POLICY_URL).catch(() => {});
    }
  }

  /**
   * Consulta el enlace en Supabase y abre Políticas de IA
   */
  static async openAIEducationalPolicy(): Promise<void> {
    try {
      const url = await this.getAIEducationalPolicyUrl();
      const supported = await Linking.canOpenURL(url).catch(() => false);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(DEFAULT_AI_POLICY_URL);
      }
    } catch {
      await Linking.openURL(DEFAULT_AI_POLICY_URL).catch(() => {});
    }
  }

  /**
   * Verifica si el usuario actual ha aceptado el uso y términos del Agente IA
   */
  static async hasAcceptedAIConsent(forceRefresh = false): Promise<boolean> {
    if (!forceRefresh && this.cachedConsent !== null) {
      return this.cachedConsent;
    }

    try {
      const localValue = await AsyncStorage.getItem(AI_CONSENT_STORAGE_KEY);
      if (localValue === 'true') {
        this.cachedConsent = true;
        return true;
      }
      if (localValue === 'false') {
        this.cachedConsent = false;
        return false;
      }

      const client = getSupabaseClient();
      const session = client.getSession() || (await client.restoreSession());
      const userId = session?.guardianId;

      if (userId && session?.accessToken) {
        const url = client.getUrl();
        const anonKey = client.getAnonKey();

        const res = await fetch(
          `${url}/rest/v1/guardian_profiles?user_id=eq.${userId}&select=ai_consent_accepted&limit=1`,
          {
            headers: {
              'apikey': anonKey,
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
        );

        if (res.ok) {
          const rows = await res.json();
          if (rows && rows.length > 0 && typeof rows[0].ai_consent_accepted === 'boolean') {
            const accepted = rows[0].ai_consent_accepted;
            this.cachedConsent = accepted;
            await AsyncStorage.setItem(AI_CONSENT_STORAGE_KEY, accepted ? 'true' : 'false');
            return accepted;
          }
        }
      }
    } catch {}

    this.cachedConsent = false;
    return false;
  }

  /**
   * Guarda la aceptación o rechazo del consentimiento de IA
   */
  static async saveAIConsent(accepted: boolean): Promise<void> {
    this.cachedConsent = accepted;

    // Notificar inmediatamente a todas las pantallas y modales activos
    this.listeners.forEach((listener) => {
      try {
        listener(accepted);
      } catch (err) {
        console.error('Error notifying consent listener', err);
      }
    });

    try {
      await AsyncStorage.setItem(AI_CONSENT_STORAGE_KEY, accepted ? 'true' : 'false');

      const client = getSupabaseClient();
      const session = client.getSession() || (await client.restoreSession());
      const userId = session?.guardianId;

      if (userId && session?.accessToken) {
        const url = client.getUrl();
        const anonKey = client.getAnonKey();

        await fetch(`${url}/rest/v1/guardian_profiles?user_id=eq.${userId}`, {
          method: 'PATCH',
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal',
          },
          body: JSON.stringify({
            ai_consent_accepted: accepted,
            ai_consent_accepted_at: accepted ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          }),
        }).catch(() => null);
      }
    } catch {}
  }

  /**
   * Verifica aceptación de Términos
   */
  static async hasAcceptedTerms(forceRefresh = false): Promise<boolean> {
    if (!forceRefresh && this.cachedTermsConsent !== null) {
      return this.cachedTermsConsent;
    }
    const local = await AsyncStorage.getItem(TERMS_CONSENT_STORAGE_KEY);
    const val = local !== 'false';
    this.cachedTermsConsent = val;
    return val;
  }

  /**
   * Guarda aceptación de Términos en Supabase y localmente
   */
  static async saveTermsConsent(accepted: boolean): Promise<void> {
    this.cachedTermsConsent = accepted;
    try {
      await AsyncStorage.setItem(TERMS_CONSENT_STORAGE_KEY, accepted ? 'true' : 'false');

      const client = getSupabaseClient();
      const session = client.getSession() || (await client.restoreSession());
      const userId = session?.guardianId;

      if (userId && session?.accessToken) {
        const url = client.getUrl();
        const anonKey = client.getAnonKey();

        await fetch(`${url}/rest/v1/guardian_profiles?user_id=eq.${userId}`, {
          method: 'PATCH',
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal',
          },
          body: JSON.stringify({
            terms_accepted: accepted,
            terms_accepted_at: accepted ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          }),
        }).catch(() => null);
      }
    } catch {}
  }

  /**
   * Verifica aceptación de Privacidad
   */
  static async hasAcceptedPrivacy(forceRefresh = false): Promise<boolean> {
    if (!forceRefresh && this.cachedPrivacyConsent !== null) {
      return this.cachedPrivacyConsent;
    }
    const local = await AsyncStorage.getItem(PRIVACY_CONSENT_STORAGE_KEY);
    const val = local !== 'false';
    this.cachedPrivacyConsent = val;
    return val;
  }

  /**
   * Guarda aceptación de Privacidad en Supabase y localmente
   */
  static async savePrivacyConsent(accepted: boolean): Promise<void> {
    this.cachedPrivacyConsent = accepted;
    try {
      await AsyncStorage.setItem(PRIVACY_CONSENT_STORAGE_KEY, accepted ? 'true' : 'false');

      const client = getSupabaseClient();
      const session = client.getSession() || (await client.restoreSession());
      const userId = session?.guardianId;

      if (userId && session?.accessToken) {
        const url = client.getUrl();
        const anonKey = client.getAnonKey();

        await fetch(`${url}/rest/v1/guardian_profiles?user_id=eq.${userId}`, {
          method: 'PATCH',
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal',
          },
          body: JSON.stringify({
            privacy_accepted: accepted,
            privacy_accepted_at: accepted ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          }),
        }).catch(() => null);
      }
    } catch {}
  }

  /**
   * Resetea la caché de consentimiento
   */
  static clearCache(): void {
    this.cachedConsent = null;
    this.cachedTermsConsent = null;
    this.cachedPrivacyConsent = null;
    this.cachedTermsUrl = null;
    this.cachedPrivacyUrl = null;
    this.cachedAiPolicyUrl = null;
  }
}
