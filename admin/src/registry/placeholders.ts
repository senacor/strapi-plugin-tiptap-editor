export interface PlaceholderItem {
  /**
   * The text between the braces in the stored output, e.g. `kennzahl:umsatz` for `{kennzahl:umsatz}`.
   * Must be unique across providers and must not contain `{`, `}` or whitespace.
   */
  key: string;
  /** Shown in the menu and on the chip; defaults to the key. */
  label?: string;
  /** Groups items inside the menu; ungrouped when omitted. */
  group?: string;
}

export interface PlaceholderContext {
  /** Current, possibly unsaved, values of the whole content-manager form. */
  values: Record<string, unknown>;
  /** Name (path) of the rich-text field the editor belongs to, e.g. `blocks.0.text`. */
  fieldName: string;
  /** The locale of the document being edited, when known. */
  locale?: string;
}

export interface PlaceholderProvider {
  /** Unique id; presets can restrict their menu to a list of provider ids. */
  id: string;
  /** Called on every form change, so keep it cheap and synchronous. Return `[]` when nothing is available. */
  getItems: (ctx: PlaceholderContext) => PlaceholderItem[];
}

const registry = new Map<string, PlaceholderProvider>();
const listeners = new Set<() => void>();
let version = 0;

const notify = () => {
  version += 1;
  listeners.forEach((listener) => listener());
};

/** For `useSyncExternalStore`: lets editors react to providers registered after they mounted. */
export const subscribeToPlaceholderProviders = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export const getPlaceholderProvidersVersion = (): number => version;

/** Registers (or replaces) a provider; call it from `register(app)` in `src/admin/app.tsx`. */
export function registerPlaceholderProvider(provider: PlaceholderProvider): void {
  if (!provider.id || typeof provider.getItems !== 'function') {
    throw new Error('[TiptapEditor] A placeholder provider needs an id and a getItems function');
  }
  if (registry.has(provider.id)) {
    console.info(`[TiptapEditor] Replacing placeholder provider "${provider.id}"`);
  }
  registry.set(provider.id, provider);
  notify();
}

export function listPlaceholderProviders(): PlaceholderProvider[] {
  return Array.from(registry.values());
}

/** Test-only reset. */
export function clearPlaceholderProviders(): void {
  registry.clear();
  notify();
}

/** A key that can be written as `{key}` without ambiguity for the frontend replacer. */
export const isValidPlaceholderKey = (key: unknown): key is string =>
  typeof key === 'string' && key.length > 0 && !/[{}\s]/.test(key);

export const serializePlaceholder = (key: string): string => `{${key}}`;

export type CollectedPlaceholderItem = PlaceholderItem & { provider: string };

/**
 * Items of the given providers (all when `providerIds` is omitted) for one form state. A throwing
 * provider is logged and skipped; invalid and duplicate keys are dropped, the first one wins.
 */
export function collectPlaceholderItems(
  ctx: PlaceholderContext,
  providerIds?: string[]
): CollectedPlaceholderItem[] {
  const seen = new Set<string>();
  const out: CollectedPlaceholderItem[] = [];
  for (const provider of listPlaceholderProviders()) {
    if (providerIds && !providerIds.includes(provider.id)) continue;
    let items: PlaceholderItem[] = [];
    try {
      items = provider.getItems(ctx) ?? [];
    } catch (error) {
      console.error(`[TiptapEditor] Placeholder provider "${provider.id}" failed`, error);
    }
    for (const item of items) {
      if (!isValidPlaceholderKey(item?.key) || seen.has(item.key)) continue;
      seen.add(item.key);
      out.push({
        ...item,
        group: item.group,
        provider: provider.id,
      });
    }
  }
  return out;
}
