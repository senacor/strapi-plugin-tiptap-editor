import { useIntl } from 'react-intl';
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import { usePlaceholderItems } from '../hooks/usePlaceholderItems';

/**
 * Chip for a placeholder node. Known keys show their label; a key no provider offers any more
 * (renamed or deleted source) is flagged, because the frontend would render it as literal text.
 */
export function PlaceholderNodeView(props: NodeViewProps) {
  const { formatMessage } = useIntl();
  const { fieldName, locale } = props.extension.options as { fieldName?: string; locale?: string };
  const key = String(props.node.attrs.key ?? '');
  const items = usePlaceholderItems({ fieldName: fieldName ?? '', locale });
  const item = items.find((candidate) => candidate.key === key);
  const unknown = !item;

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
      {unknown ? `{${key}}` : (item.label ?? item.key)}
    </NodeViewWrapper>
  );
}
