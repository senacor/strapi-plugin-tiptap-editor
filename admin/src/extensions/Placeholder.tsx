import { Fragment, useMemo, type ReactNode } from 'react';
import { useIntl } from 'react-intl';
import { Node, type Editor } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { MenuItem, SimpleMenu } from '@strapi/design-system';
import { PlaceholderNodeView } from '../components/PlaceholderNodeView';
import { useSharedPlaceholderItems } from '../components/PlaceholderItemsContext';
import { serializePlaceholder } from '../registry/placeholders';
import { getFeatureOptions, type PlaceholdersConfig } from '../../../shared/src/types';

/**
 * Inline atom holding one placeholder key. Always part of the schema, regardless of the preset, so
 * a document written under a richer preset round-trips instead of losing its placeholders on save.
 * The HTML form is the text `{key}`, the same string a frontend replacer looks for.
 */
export const Placeholder = Node.create({
  name: 'placeholder',
  group: 'inline',
  inline: true,
  atom: true,
  marks: '',
  selectable: true,
  draggable: false,

  addAttributes: () => ({
    key: {
      default: '',
      parseHTML: (element: HTMLElement) => element.getAttribute('data-key') ?? '',
      renderHTML: (attrs: Record<string, unknown>) => ({ 'data-key': String(attrs.key ?? '') }),
    },
  }),

  parseHTML: () => [{ tag: 'span[data-type="placeholder"]' }],

  renderHTML: ({ node, HTMLAttributes }) => [
    'span',
    { 'data-type': 'placeholder', ...HTMLAttributes },
    serializePlaceholder(String(node.attrs.key ?? '')),
  ],

  renderText: ({ node }) => serializePlaceholder(String(node.attrs.key ?? '')),

  addNodeView: () => ReactNodeViewRenderer(PlaceholderNodeView),
});

export function insertPlaceholder(editor: Editor, key: string): boolean {
  return editor.chain().focus().insertContent({ type: 'placeholder', attrs: { key } }).run();
}

/** Must render below `PlaceholderItemsProvider`, otherwise the shared items are not available. */
export function PlaceholderMenu(
  props: Parameters<typeof usePlaceholders>[1] & { editor: Editor | null }
) {
  return <>{usePlaceholders(props.editor, props).placeholderMenu}</>;
}

/** Toolbar menu listing the placeholders the registered providers offer for the current form. */
export function usePlaceholders(
  editor: Editor | null,
  props: {
    config: PlaceholdersConfig | boolean | undefined;
    disabled?: boolean;
  }
): { placeholderMenu: ReactNode } {
  const { formatMessage } = useIntl();
  const providers = getFeatureOptions<PlaceholdersConfig>(props.config as never, {})?.providers;
  const allItems = useSharedPlaceholderItems();
  // The menu honours the preset's provider list; chips of existing content use all providers.
  const items = useMemo(
    () => (allItems ?? []).filter((item) => !providers || providers.includes(item.provider)),
    [allItems, providers]
  );
  const groups = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const item of items) {
      const group = item.group ?? '';
      map.set(group, [...(map.get(group) ?? []), item]);
    }
    return Array.from(map.entries());
  }, [items]);

  // Nothing registered: no menu at all instead of a permanently empty one.
  if (!props.config || allItems === undefined) {
    return { placeholderMenu: null };
  }

  return {
    placeholderMenu: (
      <SimpleMenu
        label={formatMessage({
          id: 'tiptap-editor.placeholders.insert',
          defaultMessage: 'Insert placeholder',
        })}
        size="S"
        variant="tertiary"
        disabled={props.disabled || !editor || items.length === 0}
      >
        {groups.map(([group, groupItems]) => (
          <Fragment key={group}>
            {group && <MenuItem disabled>{group}</MenuItem>}
            {groupItems.map((item) => (
              <MenuItem
                key={item.key}
                onSelect={() => editor && insertPlaceholder(editor, item.key)}
              >
                {item.label ?? item.key}
              </MenuItem>
            ))}
          </Fragment>
        ))}
      </SimpleMenu>
    ),
  };
}
