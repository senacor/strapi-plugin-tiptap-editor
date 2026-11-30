import { beforeEach, describe, expect, it, vi } from 'vitest';

const validDocumentA = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }] }],
};
const validDocumentB = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'B' }] }],
};
const emptyDocument = { type: 'doc', content: [{ type: 'paragraph' }] };

let fieldValue: unknown = JSON.stringify(validDocumentA);
const fieldOnChange = vi.fn();
const mockEditorUpdateRef = { current: null as string | null };
let capturedEditorOptions:
  | { onUpdate?: (payload: { editor: typeof mockEditor }) => void }
  | undefined;
const setContent = vi.fn((content: unknown) => {
  mockEditor.getJSON.mockReturnValue(content);
  return true;
});
const mockEditor = {
  commands: { setContent },
  getJSON: vi.fn(() => validDocumentA),
};

vi.mock('@strapi/strapi/admin', () => ({
  useField: () => ({
    value: fieldValue,
    onChange: fieldOnChange,
  }),
}));

vi.mock('@tiptap/react', () => ({
  useEditor: vi.fn((options) => {
    capturedEditorOptions = options;
    return mockEditor;
  }),
}));

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return {
    ...actual,
    useEffect: (effect: () => void) => effect(),
    useRef: () => mockEditorUpdateRef,
    useMemo: (factory: () => unknown) => factory(),
    useState: (init: unknown) => [typeof init === 'function' ? (init as () => unknown)() : init, vi.fn()],
  };
});

import { useTiptapEditor } from '../../admin/src/utils/tiptapUtils';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';

const testExtensions = [StarterKit];
const headingIdExtensions = [
  StarterKit.configure({ heading: false }),
  Heading.extend({
    addAttributes() {
      return { ...this.parent?.(), id: { default: null } };
    },
  }),
];

describe('useTiptapEditor external content synchronization', () => {
  beforeEach(() => {
    fieldValue = JSON.stringify(validDocumentA);
    fieldOnChange.mockReset();
    setContent.mockClear();
    mockEditor.getJSON.mockReturnValue(validDocumentA);
    capturedEditorOptions = undefined;
    mockEditorUpdateRef.current = null;
  });

  it('applies a changed valid external field value after initialization', () => {
    useTiptapEditor('content', '', testExtensions);

    fieldValue = JSON.stringify(validDocumentB);
    useTiptapEditor('content', '', testExtensions);

    expect(setContent).toHaveBeenCalledWith(validDocumentB, { emitUpdate: false });
  });

  it('does not emit a field update when synchronizing external content', () => {
    useTiptapEditor('content', '', testExtensions);

    fieldValue = JSON.stringify(validDocumentB);
    useTiptapEditor('content', '', testExtensions);

    expect(fieldOnChange).not.toHaveBeenCalled();
  });

  it('does not replace semantically equal external content and preserves user updates', () => {
    useTiptapEditor('content', '', testExtensions);
    fieldValue = JSON.stringify(validDocumentA);
    useTiptapEditor('content', '', testExtensions);

    expect(setContent).not.toHaveBeenCalled();

    capturedEditorOptions?.onUpdate?.({ editor: mockEditor });
    expect(fieldOnChange).toHaveBeenCalledWith('content', JSON.stringify(validDocumentA));

    mockEditor.getJSON.mockClear();
    fieldValue = fieldOnChange.mock.calls[0][1];
    useTiptapEditor('content', '', testExtensions);

    expect(mockEditor.getJSON).not.toHaveBeenCalled();
  });

  it('replaces stale content with an explicit empty document', () => {
    useTiptapEditor('content', '', testExtensions);

    fieldValue = JSON.stringify(emptyDocument);
    useTiptapEditor('content', '', testExtensions);

    expect(setContent).toHaveBeenCalledWith(emptyDocument, { emitUpdate: false });
  });

  it('leaves the current document unchanged for malformed external content', () => {
    useTiptapEditor('content', '', testExtensions);

    fieldValue = '{malformed';
    useTiptapEditor('content', '', testExtensions);

    expect(setContent).not.toHaveBeenCalled();
    expect(mockEditor.getJSON()).toEqual(validDocumentA);
  });

  it('normalizes duplicate heading IDs from external content before syncing the field', () => {
    const duplicateDocument = {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2, id: 'same' }, content: [{ type: 'text', text: 'First' }] },
        { type: 'heading', attrs: { level: 2, id: 'same' }, content: [{ type: 'text', text: 'Second' }] },
      ],
    };
    const onCleanup = vi.fn();
    fieldValue = JSON.stringify(duplicateDocument);

    useTiptapEditor('content', '', headingIdExtensions, {}, onCleanup);

    const normalized = JSON.parse(fieldOnChange.mock.calls[0][1]);
    expect(normalized.content[0].attrs.id).toBe('same');
    expect(normalized.content[1].attrs.id).toBeNull();
    expect(normalized.content[1].content[0].text).toBe('Second');
    expect(onCleanup).toHaveBeenCalledWith(1);
  });
});
