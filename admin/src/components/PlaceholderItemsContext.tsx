import { createContext, useContext, type ReactNode } from 'react';
import { usePlaceholderItems } from '../hooks/usePlaceholderItems';
import type { CollectedPlaceholderItem } from '../registry/placeholders';

/** `undefined` = no provider above or nothing registered; consumers must not flag keys as unknown. */
const PlaceholderItemsContext = createContext<CollectedPlaceholderItem[] | undefined>(undefined);

type ProviderProps = {
  fieldName: string;
  locale?: string;
  /** When false, no form subscription is made and the context stays `undefined`. */
  enabled: boolean;
  children: ReactNode;
};

function ActiveProvider({ fieldName, locale, children }: Omit<ProviderProps, 'enabled'>) {
  const items = usePlaceholderItems({ fieldName, locale });
  return (
    <PlaceholderItemsContext.Provider value={items}>{children}</PlaceholderItemsContext.Provider>
  );
}

/** Computes the placeholder items once per editor and shares them with the menu and the chips. */
export function PlaceholderItemsProvider({ enabled, children, ...rest }: ProviderProps) {
  if (!enabled) {
    return (
      <PlaceholderItemsContext.Provider value={undefined}>
        {children}
      </PlaceholderItemsContext.Provider>
    );
  }
  return <ActiveProvider {...rest}>{children}</ActiveProvider>;
}

export const useSharedPlaceholderItems = () => useContext(PlaceholderItemsContext);
