'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

const CHUNK_RELOAD_KEY = 'airwise_chunk_reload_v1';

const TabLoadingFallback = () => (
  <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600 dark:border-slate-800 dark:bg-[#131C26] dark:text-slate-300">
    Loading view...
  </div>
);

function isChunkLoadError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = 'name' in err ? String((err as { name?: unknown }).name) : '';
  const message = 'message' in err ? String((err as { message?: unknown }).message) : '';
  return (
    name === 'ChunkLoadError' ||
    /ChunkLoadError|Loading chunk .* failed|Failed to fetch dynamically imported module/i.test(
      message
    )
  );
}

/**
 * Wraps dynamic imports so transient network blips or stale chunk manifests
 * after a server restart recover cleanly instead of crashing the view.
 */
async function loadWithRetry<T extends ComponentType<never>>(
  importer: () => Promise<T>
): Promise<T> {
  try {
    const mod = await importer();
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
    }
    return mod;
  } catch (firstErr) {
    if (!isChunkLoadError(firstErr)) throw firstErr;

    await new Promise((resolve) => setTimeout(resolve, 300));
    try {
      return await importer();
    } catch (secondErr) {
      if (typeof window !== 'undefined' && isChunkLoadError(secondErr)) {
        const alreadyReloaded = sessionStorage.getItem(CHUNK_RELOAD_KEY);
        if (!alreadyReloaded) {
          sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
          window.location.reload();
          return new Promise<T>(() => {});
        }
      }
      throw secondErr;
    }
  }
}

export const HistoryView = dynamic(
  () =>
    loadWithRetry(() =>
      import('./HistoryView').then((mod) => mod.HistoryView as ComponentType<never>)
    ) as Promise<typeof import('./HistoryView').HistoryView>,
  { loading: TabLoadingFallback }
);

export const DailyPlanView = dynamic(
  () =>
    loadWithRetry(() =>
      import('./DailyPlanView').then((mod) => mod.DailyPlanView as ComponentType<never>)
    ) as Promise<typeof import('./DailyPlanView').DailyPlanView>,
  { loading: TabLoadingFallback }
);

export const AssistantView = dynamic(
  () =>
    loadWithRetry(() =>
      import('./AssistantView').then((mod) => mod.AssistantView as ComponentType<never>)
    ) as Promise<typeof import('./AssistantView').AssistantView>,
  { loading: TabLoadingFallback }
);

export const ImpactTrackerView = dynamic(
  () =>
    loadWithRetry(() =>
      import('./ImpactTrackerView').then((mod) => mod.ImpactTrackerView as ComponentType<never>)
    ) as Promise<typeof import('./ImpactTrackerView').ImpactTrackerView>,
  { loading: TabLoadingFallback }
);

export const CommunityView = dynamic(
  () =>
    loadWithRetry(() =>
      import('./CommunityView').then((mod) => mod.CommunityView as ComponentType<never>)
    ) as Promise<typeof import('./CommunityView').CommunityView>,
  { loading: TabLoadingFallback }
);

export const HouseholdProfileModal = dynamic(
  () =>
    loadWithRetry(() =>
      import('./HouseholdProfileModal').then(
        (mod) => mod.HouseholdProfileModal as ComponentType<never>
      )
    ) as Promise<typeof import('./HouseholdProfileModal').HouseholdProfileModal>,
  { ssr: false }
);
