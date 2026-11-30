import { forwardRef, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Box } from '@strapi/design-system';
import BaseTiptapInput from './BaseTiptapInput';
import { EditorErrorBoundary } from './EditorErrorBoundary';
import { FeatureGuard } from './FeatureGuard';
import { TiptapInputProps, useTiptapEditor } from '../utils/tiptapUtils';
import { Spacer } from './Spacer';
import { useStarterKit } from '../extensions/StarterKit';
import { PlaceholderMenu } from '../extensions/Placeholder';
import { usePlaceholderProviderVersion } from '../hooks/usePlaceholderItems';
import { listPlaceholderProviders } from '../registry/placeholders';
import { PlaceholderItemsProvider } from './PlaceholderItemsContext';
import { useLink } from '../extensions/Link';
import { useHeading } from '../extensions/Heading';
import { useImage } from '../extensions/Image';
import { useScript } from '../extensions/Script';
import { useTable } from '../extensions/Table';
import { useTextAlign } from '../extensions/TextAlign';
import { useTextColor } from '../extensions/TextColor';
import { useHighlightColor } from '../extensions/HighlightColor';
import { usePresetConfig } from '../hooks/usePresetConfig';
import { buildExtensions } from '../utils/buildExtensions';
import { getSpellcheckAttributes } from '../utils/spellcheck';
import { TiptapPresetConfig, MINIMAL_PRESET_CONFIG, getFeatureOptions, isFeatureEnabled } from '../../../shared/types';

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

const InnerEditor = forwardRef<HTMLDivElement, InnerEditorProps>(
  ({ config, presetName, articleLocale, ...props }, forwardedRef) => {
    const [cleanedAnchors, setCleanedAnchors] = useState(0);
    // Memoize on presetName string — stable across parent re-renders
    const extensions = useMemo(() => {
      return buildExtensions(config);
    }, [presetName]); // eslint-disable-line react-hooks/exhaustive-deps

    const spellcheckAttributes = getSpellcheckAttributes(config.spellcheck, articleLocale);
    const { editor, field } = useTiptapEditor(props.name, '', extensions, {
      attributes: spellcheckAttributes,
    }, setCleanedAnchors);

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
    const textAlign = useTextAlign(editor, { disabled: props.disabled });
    const textColor = useTextColor(editor, { disabled: props.disabled });
    const highlightColor = useHighlightColor(editor, { disabled: props.disabled });
    usePlaceholderProviderVersion(); // re-render when providers get registered later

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
        >
          <FeatureGuard featureValue={config?.heading}>
            {heading.headingSelect}
            {headingOptions?.seoTag === true ? heading.headingTagSelect : null}
            {jumpLinksEnabled ? heading.headingAnchorButton : null}
            {jumpLinksEnabled ? heading.headingAnchorDialog : null}
            <Spacer width={8} />
          </FeatureGuard>
          <FeatureGuard featureValue={config?.bold}>
            {starterKit.boldButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.italic}>
            {starterKit.italicButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.underline}>
            {starterKit.underlineButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.strike}>
            {starterKit.strikeButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.superscript}>
            {script.superscriptButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.subscript}>
            {script.subscriptButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.textColor}>
            {textColor.textColorButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.highlightColor}>
            {highlightColor.highlightColorButton}
          </FeatureGuard>
          <Spacer width={8} />
          <FeatureGuard featureValue={config?.textAlign}>
            {textAlign.textAlignLeftButton}
            {textAlign.textAlignCenterButton}
            {textAlign.textAlignRightButton}
            {textAlign.textAlignJustifyButton}
            <Spacer width={8} />
          </FeatureGuard>
          <FeatureGuard featureValue={config?.bulletList}>
            {starterKit.bulletButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.orderedList}>
            {starterKit.orderedButton}
          </FeatureGuard>
          <Spacer width={8} />
          <FeatureGuard featureValue={config?.code}>
            {starterKit.codeButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.blockquote}>
            {starterKit.blockquoteButton}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.link}>
            {link.linkButton}
            {link.linkDialog}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.mediaLibrary}>
            {image.imageButton}
            {image.imageDialog}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.table}>
            <Spacer width={8} />
            {table.tableButton}
            {table.addColumnButton}
            {table.removeColumnButton}
            {table.addRowButton}
            {table.removeRowButton}
            {table.tableDialog}
          </FeatureGuard>
          <FeatureGuard featureValue={config?.placeholders}>
            <Spacer width={8} />
            <PlaceholderMenu editor={editor} config={config.placeholders} disabled={props.disabled} />
          </FeatureGuard>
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
