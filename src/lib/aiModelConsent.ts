/* eslint-disable @typescript-eslint/no-explicit-any */
import { aiBackgroundPreloader } from './aiBackgroundPreloader';

export type AiConsentStatus = 'granted' | 'declined' | 'pending';

const CONSENT_KEY = 'nbonline_ai_model_consent';

export function getAiModelConsent(): AiConsentStatus {
  if (typeof window === 'undefined') return 'pending';
  const val = localStorage.getItem(CONSENT_KEY);
  if (val === 'granted' || val === 'declined') {
    return val as AiConsentStatus;
  }
  return 'pending';
}

export async function setAiModelConsent(status: 'granted' | 'declined'): Promise<void> {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONSENT_KEY, status);

  if (status === 'granted') {
    // Start preloading models only upon explicit user consent
    aiBackgroundPreloader.startSilentPreload();
  } else {
    // Delete model weights from browser cache and unloads pipelines
    await deleteAllCachedModelWeights();
  }

  // Dispatch global custom event for reactive UI updates
  window.dispatchEvent(new CustomEvent('nbonline_ai_consent_changed', { detail: { status } }));
}

/**
 * Purges cached AI model weights from Browser CacheStorage and IndexedDB
 */
export async function deleteAllCachedModelWeights(): Promise<{ deletedCount: number; message: string }> {
  let deletedCount = 0;

  try {
    // 1. Delete Browser CacheStorage entries (Transformers.js ONNX models & WebLLM weights)
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      for (const key of keys) {
        if (
          key.includes('transformers') ||
          key.includes('onnx') ||
          key.includes('webllm') ||
          key.includes('mlc') ||
          key.includes('huggingface') ||
          key.includes('model')
        ) {
          const success = await caches.delete(key);
          if (success) deletedCount++;
        }
      }
    }

    // 2. Clear IndexedDB databases associated with WebLLM / MLC cache
    if (typeof indexedDB !== 'undefined' && indexedDB.databases) {
      try {
        const dbs = await indexedDB.databases();
        for (const db of dbs) {
          if (db.name && (db.name.includes('webllm') || db.name.includes('mlc') || db.name.includes('transformers'))) {
            indexedDB.deleteDatabase(db.name);
            deletedCount++;
          }
        }
      } catch (idbErr) {
        console.warn('IndexedDB model cleanup note:', idbErr);
      }
    }

    return {
      deletedCount,
      message: `Successfully purged ${deletedCount} AI model weight cache buckets from local storage.`,
    };
  } catch (err: any) {
    console.error('Failed to purge model cache:', err);
    return {
      deletedCount: 0,
      message: `Model purge notice: ${err.message || String(err)}`,
    };
  }
}
