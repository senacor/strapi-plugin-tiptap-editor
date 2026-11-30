import { useMemo, useSyncExternalStore } from 'react';
import { useForm } from '@strapi/strapi/admin';
import {
  collectPlaceholderItems,
  getPlaceholderProvidersVersion,
  subscribeToPlaceholderProviders,
} from '../registry/placeholders';

/** Number of registered providers; re-renders when providers are (re-)registered later on. */
export function usePlaceholderProviderVersion(): number {
  return useSyncExternalStore(
    subscribeToPlaceholderProviders,
    getPlaceholderProvidersVersion,
    getPlaceholderProvidersVersion
  );
}

/**
 * The placeholders of all registered providers for the field right now; recomputed whenever the
 * form changes. Prefer the shared result from `PlaceholderItemsProvider` over calling this directly.
 */
export function usePlaceholderItems(options: { fieldName: string; locale?: string }) {
  // `false`: no form context (e.g. a stray render outside the content manager) yields undefined.
  const values = useForm('TiptapPlaceholders', (state) => state.values, false);
  const providersVersion = usePlaceholderProviderVersion();
  const { fieldName, locale } = options;

  return useMemo(
    () =>
      collectPlaceholderItems({
        values: (values ?? {}) as Record<string, unknown>,
        fieldName,
        locale,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, fieldName, locale, providersVersion]
  );
}
