import { describe, it, expect, vi } from 'vitest';

vi.mock('@tiptap/react', () => ({
  ReactNodeViewRenderer: vi.fn(),
  NodeViewWrapper: 'span',
  NodeViewContent: 'span',
}));
vi.mock('@strapi/design-system', () => ({ SimpleMenu: 'SimpleMenu', MenuItem: 'MenuItem' }));
vi.mock('@strapi/icons', () => ({ Hashtag: 'Hashtag' }));
vi.mock('@strapi/strapi/admin', () => ({ useForm: vi.fn(() => ({})) }));
vi.mock('react-intl', () => ({ useIntl: () => ({ formatMessage: () => '' }) }));
vi.mock('../../admin/src/components/PlaceholderNodeView', () => ({ PlaceholderNodeView: 'View' }));

import { Editor, getSchema } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { Placeholder, insertPlaceholder } from '../../admin/src/extensions/Placeholder';
import { buildExtensions } from '../../admin/src/utils/buildExtensions';

const make = (content: object = { type: 'doc', content: [{ type: 'paragraph' }] }) =>
  new Editor({ extensions: [Document, Paragraph, Text, Placeholder], content });

describe('Placeholder node', () => {
  it('is in the schema even when the preset does not enable placeholders', () => {
    const schema = getSchema(buildExtensions({ bold: true }));
    expect(schema.nodes.placeholder).toBeDefined();
  });

  it('inserts as one atom and serializes to {key} in text', () => {
    const editor = make({
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hi ' }] }],
    });
    // No DOM here, so `focus()` (which insertPlaceholder chains) cannot run; insert at the end directly.
    editor.commands.insertContentAt(editor.state.doc.content.size - 1, {
      type: 'placeholder',
      attrs: { key: 'kennzahl:revenue' },
    });
    expect(editor.getJSON().content?.[0].content?.[1]).toEqual({
      type: 'placeholder',
      attrs: { key: 'kennzahl:revenue' },
    });
    expect(editor.getText()).toBe('Hi {kennzahl:revenue}');
    editor.destroy();
  });

  it('insertPlaceholder inserts a placeholder node with the key', () => {
    const run = vi.fn(() => true);
    const insertContent = vi.fn(() => ({ run }));
    const chain = { focus: () => ({ insertContent }) };
    expect(insertPlaceholder({ chain: () => chain } as any, 'kennzahl:revenue')).toBe(true);
    expect(insertContent).toHaveBeenCalledWith({
      type: 'placeholder',
      attrs: { key: 'kennzahl:revenue' },
    });
  });

  it('writes {key} and data-key to HTML and reads the key back', () => {
    const config = (Placeholder as any).config;
    const node = { attrs: { key: 'kennzahl-datum:x' } };
    expect(config.renderHTML({ node, HTMLAttributes: { 'data-key': 'kennzahl-datum:x' } })).toEqual([
      'span',
      { 'data-type': 'placeholder', 'data-key': 'kennzahl-datum:x' },
      '{kennzahl-datum:x}',
    ]);
    const attr = config.addAttributes().key;
    expect(attr.parseHTML({ getAttribute: () => 'kennzahl-datum:x' })).toBe('kennzahl-datum:x');
    expect(attr.renderHTML({ key: 'a' })).toEqual({ 'data-key': 'a' });
  });
});
