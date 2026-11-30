import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { AppConfig } from './config';

if (typeof global.crypto !== 'object') {
  (global as any).crypto = {};
}
if (typeof global.crypto.getRandomValues !== 'function') {
  global.crypto.getRandomValues = (array: any) => {
    return Crypto.getRandomValues(array);
  };
}
if (typeof (global.crypto as any).subtle !== 'object') {
  (global.crypto as any).subtle = {
    digest: async (algorithm: string | { name: string }, data: BufferSource) => {
      const algoName = typeof algorithm === 'string' ? algorithm : algorithm.name;
      if (algoName.toUpperCase().replace('-', '') === 'SHA256') {
        const uint8Array = new Uint8Array(
          data instanceof ArrayBuffer ? data : data.buffer,
          data instanceof ArrayBuffer ? 0 : data.byteOffset,
          data.byteLength
        );
        let binary = '';
        for (let i = 0; i < uint8Array.byteLength; i++) {
          binary += String.fromCharCode(uint8Array[i]);
        }
        const digestHex = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          binary,
          { encoding: Crypto.CryptoEncoding.HEX }
        );
        const hexMatches = digestHex.match(/.{1,2}/g) || [];
        const resultBytes = new Uint8Array(hexMatches.map((byte) => parseInt(byte, 16)));
        return resultBytes.buffer;
      }
      throw new Error(`Unsupported digest algorithm: ${algoName}`);
    },
  };
}

export const supabase = createClient(AppConfig.SUPABASE_URL, AppConfig.SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: Platform.OS === 'web' ? 'pkce' : 'implicit',
  },
});
