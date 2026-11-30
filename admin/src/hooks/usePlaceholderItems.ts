import { useMemo } from 'react';
import { useForm } from '@strapi/strapi/admin';
import { collectPlaceholderItems } from '../registry/placeholders';

/** The placeholders available for the field right now; recomputed whenever the form changes. */
export function usePlaceholderItems(options: {
  fieldName: string;
  locale?: string;
  providers?: string[];
}) {
  // `false`: no form context (e.g. a stray render outside the content manager) yields undefined.
  const values = useForm('TiptapPlaceholders', (state) => state.values, false);
  const { fieldName, locale, providers } = options;
  const providerKey = providers?.join(',');

  return useMemo(
    () =>
      collectPlaceholderItems(
        { values: (values ?? {}) as Record<string, unknown>, fieldName, locale },
        providers
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, fieldName, locale, providerKey]
  );
}
