import { useIntl } from 'react-intl';
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import { useSharedPlaceholderItems } from './PlaceholderItemsContext';

/**
 * Chip for a placeholder node. Known keys show their label; a key no provider offers any more
 * (renamed or deleted source) is flagged, because the frontend would render it as literal text.
 */
export function PlaceholderNodeView(props: NodeViewProps) {
  const { formatMessage } = useIntl();
  const key = String(props.node.attrs.key ?? '');
  const items = useSharedPlaceholderItems();
  const item = items?.find((candidate) => candidate.key === key);
  // Without any item source (no providers / outside the provider) we cannot tell, so don't flag.
  const unknown = items !== undefined && !item;

  return (
    <NodeViewWrapper
      as="span"
      className="placeholder-chip"
      data-type="placeholder"
      data-unknown={unknown || undefined}
      data-selected={props.selected || undefined}
      contentEditable={false}
      title={
        unknown
          ? formatMessage(
              {
                id: 'tiptap-editor.placeholders.unknown',
                defaultMessage: 'Unknown placeholder {key}',
              },
              { key: `{${key}}` }
            )
          : `{${key}}`
      }
    >
      {item ? (item.label ?? item.key) : `{${key}}`}
    </NodeViewWrapper>
  );
}
