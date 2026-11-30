import { forwardRef, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Box } from '@strapi/design-system';
import BaseTiptapInput from './BaseTiptapInput';
import { EditorErrorBoundary } from './EditorErrorBoundary';
import { Spacer } from './Spacer';
import { TiptapInputProps, useTiptapEditor } from '../utils/tiptapUtils';
import { ResponsiveToolbar } from './ResponsiveToolbar';
import { useStarterKit } from '../extensions/StarterKit';
import { PlaceholderMenu } from '../extensions/Placeholder';
import { usePlaceholderProviderVersion } from '../hooks/usePlaceholderItems';
import { listPlaceholderProviders } from '../registry/placeholders';
import { PlaceholderItemsProvider } from './PlaceholderItemsContext';
import { useRichTextComponents } from '../extensions/Components';
import { useLink } from '../extensions/Link';
import { useHeading } from '../extensions/Heading';
import { useImage } from '../extensions/Image';
import { useScript } from '../extensions/Script';
import { useTable } from '../extensions/Table';
import { useTableCellBackground } from '../extensions/TableCellBackground';
import { useTextAlign } from '../extensions/TextAlign';
import { useTextColor } from '../extensions/TextColor';
import { useHighlightColor } from '../extensions/HighlightColor';
import { usePresetConfig } from '../hooks/usePresetConfig';
import { buildExtensions } from '../utils/buildExtensions';
import { getSpellcheckAttributes } from '../utils/spellcheck';
import {
  TableConfig,
  TiptapPresetConfig,
  MINIMAL_PRESET_CONFIG,
  getFeatureOptions,
  isFeatureEnabled,
} from '../../../shared/src/types';
import type { ToolbarItem } from './ResponsiveToolbar';

type LocaleAwareInputProps = TiptapInputProps & {
  locale?: string;
  document?: { locale?: string };
};

const getActiveArticleLocale = (props: LocaleAwareInputProps): string | undefined => {
  const directLocale = props.locale ?? props.document?.locale;
  if (directLocale) return directLocale;

  if (typeof window === 'undefined') return undefined;

  const query = new URLSearchParams(window.location.search);
  return query.get('plugins[i18n][locale]') ?? query.get('locale') ?? undefined;
};

// ─── Inner editor ────────────────────────────────────────────────────────────
// Mounted only AFTER preset config is resolved, so useEditor receives the
// correct extensions on first render and never needs to swap them.

type InnerEditorProps = LocaleAwareInputProps & {
  config: TiptapPresetConfig;
  presetName: string | undefined;
  articleLocale?: string;
};

/**
 * Type guard to check if a toolbar item is valid.
 * @param item - The toolbar item to check.
 * @returns True if the item is a valid ToolbarItem, false otherwise.
 */
const isToolbarItem = (item: ToolbarItem | false | undefined): item is ToolbarItem => Boolean(item);

const InnerEditor = forwardRef<HTMLDivElement, InnerEditorProps>(
  ({ config, presetName, articleLocale, ...props }, forwardedRef) => {
    const [cleanedAnchors, setCleanedAnchors] = useState(0);
    // Memoize on presetName string — stable across parent re-renders
    const extensions = useMemo(() => {
      return buildExtensions(config);
    }, [presetName]); // eslint-disable-line react-hooks/exhaustive-deps

    const spellcheckAttributes = getSpellcheckAttributes(config.spellcheck, articleLocale);
    const { editor, field, removedContent, contentError } = useTiptapEditor(
      props.name,
      '',
      extensions,
      { attributes: spellcheckAttributes },
      setCleanedAnchors
    );

    const starterKit = useStarterKit(editor, { disabled: props.disabled });
    const headingOptions = getFeatureOptions(config.heading, {
      levels: [1, 2, 3, 4, 5, 6],
      seoTag: false,
      jumpLinks: false,
    });
    const heading = useHeading(editor, { disabled: props.disabled, levels: headingOptions?.levels });
    const jumpLinksEnabled = isFeatureEnabled(config.heading) && headingOptions?.jumpLinks === true;
    const link = useLink(editor, { disabled: props.disabled, jumpLinks: jumpLinksEnabled });
    const image = useImage(editor, { disabled: props.disabled });
    const script = useScript(editor, { disabled: props.disabled });
    const table = useTable(editor, { disabled: props.disabled });
    const tableOptions = getFeatureOptions<TableConfig>(config.table, {});
    const cellBackground = useTableCellBackground(editor, { disabled: props.disabled });
    const textAlign = useTextAlign(editor, { disabled: props.disabled });
    const textColor = useTextColor(editor, { disabled: props.disabled, config: config.textColor });
    const highlightColor = useHighlightColor(editor, { disabled: props.disabled, config: config.highlightColor });
    usePlaceholderProviderVersion(); // re-render when providers get registered later
    const components = useRichTextComponents(editor, { config, disabled: props.disabled });

    const toolbarItemCandidates: Array<ToolbarItem | false | undefined> = [
      config.heading && {
        id: 'heading',
        content: (
          <>
            {heading.headingSelect}
            {headingOptions?.seoTag === true ? heading.headingTagSelect : null}
            {jumpLinksEnabled ? heading.headingAnchorButton : null}
            {jumpLinksEnabled ? heading.headingAnchorDialog : null}
          </>
        ),
      },
      config.bold && { id: 'bold', content: starterKit.boldButton },
      config.italic && { id: 'italic', content: starterKit.italicButton },
      config.underline && { id: 'underline', content: starterKit.underlineButton },
      (config.bold || config.italic || config.underline) && {
        id: 'basicTextSpacer',
        content: <Spacer margin={1} />,
      },
      config.strike && { id: 'strike', content: starterKit.strikeButton },
      config.superscript && { id: 'superscript', content: script.superscriptButton },
      config.subscript && { id: 'subscript', content: script.subscriptButton },
      config.textColor && { id: 'textColor', content: textColor.textColorButton },
      config.highlightColor && { id: 'highlightColor', content: highlightColor.highlightColorButton },
      (config.strike || config.superscript || config.subscript || config.textColor || config.highlightColor) && {
        id: 'textDecorationSpacer',
        content: <Spacer margin={1} />,
      },
      config.textAlign && {
        id: 'textAlign',
        content: (
          <>
            {textAlign.textAlignLeftButton}
            {textAlign.textAlignCenterButton}
            {textAlign.textAlignRightButton}
            {textAlign.textAlignJustifyButton}
          </>
        ),
      },
      config.textAlign && { id: 'textAlignSpacer', content: <Spacer margin={1} /> },
      config.bulletList && { id: 'bullet', content: starterKit.bulletButton },
      config.orderedList && { id: 'ordered', content: starterKit.orderedButton },
      (config.bulletList || config.orderedList) && {
        id: 'listSpacer',
        content: <Spacer margin={1} />,
      },
      config.code && { id: 'code', content: starterKit.codeButton },
      config.blockquote && { id: 'blockquote', content: starterKit.blockquoteButton },
      config.link && {
        id: 'link',
        content: (
          <>
            {link.linkButton}
            {link.linkDialog}
          </>
        ),
      },
      config.mediaLibrary && {
        id: 'mediaLibrary',
        content: (
          <>
            {image.imageButton}
            {image.imageDialog}
          </>
        ),
      },
      (config.code || config.blockquote || config.link || config.mediaLibrary) && {
        id: 'insertSpacer',
        content: <Spacer margin={1} />,
      },
      config.table && {
        id: 'table',
        content: (
          <>
            {table.tableButton}
            {table.addColumnButton}
            {table.removeColumnButton}
            {table.addRowButton}
            {table.removeRowButton}
            {tableOptions?.cellBackground && cellBackground.cellBackgroundButton}
            {table.tableDialog}
          </>
        ),
      },
      config.table && { id: 'tableSpacer', content: <Spacer margin={1} /> },
      config.placeholders && editor && {
        id: 'placeholders',
        content: (
          <PlaceholderMenu editor={editor} config={config.placeholders} disabled={props.disabled} />
        ),
      },
      // Dialog renders outside the toolbar so it survives the overflow popover closing
      Boolean(components.componentsMenu) && { id: 'components', content: components.componentsMenu },
    ];

    const rawToolbarItems = toolbarItemCandidates.filter(isToolbarItem);

    // Clean up consecutive, leading, or trailing spacers
    const toolbarItems = rawToolbarItems.filter((item, idx, arr) => {
      const isSpacer = item.id.toLowerCase().includes('spacer');
      if (!isSpacer) return true;

      if (idx === 0 || idx === arr.length - 1) return false;

      const prevIsSpacer = arr[idx - 1].id.toLowerCase().includes('spacer');
      return !prevIsSpacer;
    });

    if (!editor) return null;

    return (
      <EditorErrorBoundary>
        <PlaceholderItemsProvider
          enabled={listPlaceholderProviders().length > 0}
          fieldName={props.name}
          locale={articleLocale}
        >
        <BaseTiptapInput
          editor={editor}
          field={field}
          {...props}
          ref={forwardedRef}
          noPresetConfigured={!presetName}
          anchorCleanupCount={cleanedAnchors}
          spellcheck={config.spellcheck}
          articleLocale={articleLocale}
          removedContent={removedContent}
          contentError={contentError}
        >
          <ResponsiveToolbar items={toolbarItems} />
          {components.componentDialog}
        </BaseTiptapInput>
        </PlaceholderItemsProvider>
      </EditorErrorBoundary>
    );
  }
);

// ─── Outer wrapper ───────────────────────────────────────────────────────────
// Handles async preset fetching; renders loading state until config is ready.

type RichTextInputProps = LocaleAwareInputProps & {
  attribute?: { options?: { preset?: string } };
};

const RichTextInput = forwardRef<HTMLDivElement, RichTextInputProps>((props, forwardedRef) => {
  const { formatMessage } = useIntl();
  const rawPresetName = props.attribute?.options?.preset;
  const normalizedPresetName = rawPresetName?.trim() || undefined;
  const articleLocale = getActiveArticleLocale(props);

  const { config, isLoading } = usePresetConfig(normalizedPresetName);

  if (isLoading) {
    return (
      <Box padding={4}>
        {formatMessage({ id: 'tiptap-editor.loading', defaultMessage: 'Loading editor...' })}
      </Box>
    );
  }

  return (
    <InnerEditor
      ref={forwardedRef}
      config={config ?? MINIMAL_PRESET_CONFIG}
      presetName={normalizedPresetName}
      articleLocale={articleLocale}
      {...props}
    />
  );
});

export default RichTextInput;
