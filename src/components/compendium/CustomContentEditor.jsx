/**
 * Manual custom-content editor.
 *
 * The canonical manifest owns field admission and bounded enum values. This
 * component adds only human-facing controls, explanations, dependency pickers,
 * the interpretation receipt, and the same-seed sample. Keeping the form
 * in a leaf prevents the Compendium manager from becoming a second schema.
 */

import {
  DEITY_ALIGNMENT,
  DEITY_LAW,
  DEITY_TIER,
  satisfiesOptions,
} from '../../domain/customContentSchema.js';
import { td } from '../../copy/deityAuthoring.js';
import {
  contentFieldTruth,
} from '../../domain/content/contentEffectProjection.js';
import { getCustomContentField } from '../../domain/content/customContentManifest.js';
import CategorySelect from '../primitives/CategorySelect.jsx';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { CONTENT_PREVIEW_ABSENT } from '../../lib/engineAbsentPaths.js';
import { FieldLabelBadge } from '../surveyor/surveyorPanelKit.jsx';
import {
  BORDER as BOR,
  CARD,
  FS,
  INK,
  MUTED as MUT,
  SECOND as SEC,
  sans,
} from '../theme.js';
import { PART, PART_HEAD } from './customContentLook.js';
import { emptyRequiredFields, optionPrinted } from './customContentPrinted.js';
import ContentInterpretation from '../contentStudio/ContentInterpretation.jsx';
import ContentSampleReceipt from '../contentStudio/ContentSampleReceipt.jsx';
import CustomContentCommitControls from './CustomContentCommitControls.jsx';
import DeityEffectPreview from './DeityEffectPreview.jsx';
import { DependenciesSection } from './Dependencies.jsx';
import { t } from '../../copy/index.js';
import {
  CUSTOM_CONTENT_CHARSET_HINTS as CHARSET_HINTS,
  CUSTOM_CONTENT_CHARSET_SURFACE_KEY as CHARSET_SURFACE_KEY,
  CUSTOM_CONTENT_FIELD_HINTS as FIELD_HINTS,
  customContentFieldLabel as fieldLabel,
} from './customContentEditorCopy.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

// These legacy arrays contribute copy only. The manifest supplies the admitted
// enum values below, so adding or removing an option has one semantic authority.
const ENUM_LABELS = Object.freeze({
  alignmentAxis: Object.freeze(Object.fromEntries(
    DEITY_ALIGNMENT.map(option => [option.key, option.label]),
  )),
  lawAxis: Object.freeze(Object.fromEntries(
    DEITY_LAW.map(option => [option.key, option.label]),
  )),
  rankAxis: Object.freeze(Object.fromEntries(
    DEITY_TIER.map(option => [option.key, option.label]),
  )),
});

const CONTROL_STYLE = Object.freeze({
  width: '100%',
  padding: '5px 8px',
  border: `1px solid ${BOR}`,
  fontSize: FS.sm,
  fontFamily: sans,
  color: INK,
  outline: 'none',
  background: CARD,
});

function listValue(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return [];
  return value.split(',').map(entry => entry.trim()).filter(Boolean);
}

/**
 * An untouched control has no value to validate yet. Its badge should explain
 * the field contract ("Presentation", "Conditional", and so on), not claim the
 * registered field is unsupported because `undefined` is not persistable.
 * Once the author enters a value, the value-aware classifier takes over.
 */
function hasAuthoredValue(value) {
  if (value == null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

// THE INK BLOTS (U7): a choice's options are drawn by the shared rule (the chosen one a black blot, the others plain
// words); the field's accent no longer tints them.
function ChoicePills({ field, options, draft, setDraft }) {
  const mobile = useIsMobile();
  const selected = new Set(listValue(draft[field]));
  return (
    <div data-blot-each="" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: '4px 0' }}>
      {orderByName(options, option => optionPrinted(field, option)).map(option => {
        const active = selected.has(option);
        return (
          <Button
            key={option}
            variant={active ? 'gold' : 'secondary'}
            size="sm"
            aria-pressed={active}
            onClick={() => {
              const next = new Set(selected);
              if (active) next.delete(option);
              else next.add(option);
              setDraft(current => ({ ...current, [field]: Array.from(next) }));
            }}
            style={{
              padding: '2px 8px',
              fontSize: chromeFontSize(FS.xxs, mobile),
              minHeight: 0,
              letterSpacing: '0.03em',
            }}
          >
            {optionPrinted(field, option)}
          </Button>
        );
      })}
    </div>
  );
}

/** The fields whose choices are the steps of a scale. */
const SCALE_FIELDS = new Set(['economicWeight', 'criticality', 'severity', 'scale', 'rankAxis', 'tierMin', 'tierMax', 'landmarkLevel', 'boonStrength', 'baneStrength']);

function EnumSelect({
  id,
  field,
  labelledBy,
  value,
  options,
  labels = {},
  placeholder = 'Not set',
  scale = false,
  onChange,
}) {
  // A scale keeps its steps; else the starting choice first, then A to Z by the words printed (LISTS 206).
  const words = (option) => (labels[option] || optionPrinted(field, option)).replace(/ \u2014 /, ': '); // the site prints no long dash (the list's words keep it: CustomItemAttributes.jsx reads what stands before it)
  const first = scale ? [] : options.filter(option => option === 'none' || option === 'neutral');
  const drawn = scale ? options : [...first, ...orderByName(options.filter(option => !first.includes(option)), words)];
  return (
    <select
      id={id}
      aria-labelledby={labelledBy}
      value={value || ''}
      onChange={onChange}
      style={CONTROL_STYLE}
    >
      <option value="">{placeholder}</option>
      {drawn.map(option => (
        <option key={option} value={option}>
          {words(option)}
        </option>
      ))}
    </select>
  );
}

function BooleanToggle({ field, draft, setDraft }) {
  const active = draft[field] === true;
  return (
    <Button
      variant={active ? 'gold' : 'secondary'}
      size="sm"
      aria-pressed={active}
      onClick={() => setDraft(current => ({ ...current, [field]: !active }))}
    >
      {active ? 'Enabled' : 'Not enabled'}
    </Button>
  );
}

function CustomContentFieldControl({
  activeCat,
  customContent,
  draft,
  field,
  labelledBy,
  setDraft,
}) {
  const mobile = useIsMobile();
  const id = `ccm-field-${field}`;
  const value = draft[field] ?? '';
  const spec = getCustomContentField(activeCat, field);
  const change = event => {
    setDraft(current => ({ ...current, [field]: event.target.value }));
  };

  if (field === 'category') {
    return (
      <CategorySelect
        id={id}
        ariaLabelledBy={labelledBy}
        type={activeCat}
        value={value}
        customContent={customContent}
        onChange={next => setDraft(current => ({ ...current, category: next }))}
        maxLength={spec?.maxLength}
        style={CONTROL_STYLE}
      />
    );
  }
  if (field === 'satisfies') {
    return (
      <CategorySelect
        id={id}
        ariaLabelledBy={labelledBy}
        options={satisfiesOptions(customContent)}
        value={value}
        onChange={next => setDraft(current => ({ ...current, satisfies: next }))}
        placeholder="No trade category"
        newLabel="Other category…"
        maxLength={spec?.maxLength}
        style={CONTROL_STYLE}
      />
    );
  }
  if (spec?.type === 'boolean') {
    return (
      <BooleanToggle field={field} draft={draft} setDraft={setDraft} />
    );
  }
  if (
    spec?.type === 'string-or-string-list'
    && Array.isArray(spec.values)
  ) {
    return (
      <ChoicePills
        field={field}
        options={spec.values}
        draft={draft}
        setDraft={setDraft}
      />
    );
  }
  if (field === 'portfolio' || field === 'epithet') {
    const maxLength = spec?.maxLength;
    const placeholder = field === 'portfolio'
      ? td('form.portfolioPlaceholder')
      : 'Such as “kept every year since the flood”';
    return (
      <>
        <textarea
          id={id}
          aria-labelledby={labelledBy}
          value={value}
          onChange={change}
          rows={2}
          maxLength={maxLength}
          placeholder={placeholder}
          style={{ ...CONTROL_STYLE, resize: 'vertical' }}
        />
        <div style={{
          textAlign: 'right',
          fontSize: chromeFontSize(FS.micro, mobile),
          color: MUT,
          marginTop: 2,
        }}>
          {String(value).length}
          {maxLength != null ? ` / ${maxLength}` : ''}
        </div>
      </>
    );
  }
  if (field === 'description') {
    return (
      <textarea
        id={id}
        aria-labelledby={labelledBy}
        value={value}
        onChange={change}
        rows={2}
        maxLength={spec?.maxLength}
        style={{ ...CONTROL_STYLE, resize: 'vertical' }}
      />
    );
  }
  if (spec?.type === 'enum' && Array.isArray(spec.values)) {
    return (
      <EnumSelect
        id={id}
        field={field}
        labelledBy={labelledBy}
        value={field === 'lawAxis' ? value || 'neutral' : value}
        options={spec.values}
        labels={ENUM_LABELS[field]}
        scale={SCALE_FIELDS.has(field)}
        placeholder={field === 'tierMin'
          ? 'Any size'
          : field === 'tierMax'
            ? 'No upper limit'
            : field === 'motifElement'
              ? 'No founding image'
              : field === 'motifAct'
                ? 'No observance'
                : 'Choose…'}
        onChange={change}
      />
    );
  }
  return (
    <input
      id={id}
      aria-labelledby={labelledBy}
      value={value}
      onChange={change}
      maxLength={spec?.maxLength ?? spec?.itemMaxLength}
      style={CONTROL_STYLE}
    />
  );
}

/**
 * The charset findings for one field, beside that field.
 *
 * NEVER A SILENT STRIP. The wall reports; the author decides. The Normalise
 * action is offered only where the leaf measured that normalising the whole
 * string would clear its findings, and it rewrites the DRAFT alone.
 */
function CharsetFieldRejections({ field, rejections, draft, setDraft }) {
  const mobile = useIsMobile();
  const mine = rejections.filter(entry => entry.field === field);
  if (mine.length === 0) return null;
  const normalisable = mine.some(entry => entry.nfcWouldPass === true);
  const value = draft[field];
  return (
    <div role="alert" style={{ marginTop: 4 }}>
      {mine.map((entry, index) => (
        <div
          key={`${entry.code}-${entry.index === undefined ? index : entry.index}`}
          style={{ fontSize: proseFontSize(FS.micro, mobile), color: SEC, lineHeight: 1.4 }}
        >
          {t(CHARSET_HINTS[entry.code] || CHARSET_HINTS.uncovered_codepoint, {
            char: entry.char,
            position: entry.position,
            max: entry.max,
            actual: entry.actual,
            surfaceName: entry.surface
              ? t(`${CHARSET_SURFACE_KEY}.${entry.surface}`)
              : '',
          })}
        </div>
      ))}
      {normalisable && typeof value === 'string' && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => setDraft(prev => ({ ...prev, [field]: value.normalize('NFC') }))}
        >
          {t('errors.customContentCharset.normalise')}
        </Button>
      )}
    </div>
  );
}

function EditorField({
  activeCat,
  charsetRejections,
  customContent,
  draft,
  field,
  setDraft,
}) {
  const mobile = useIsMobile();
  const headingId = `ccm-field-label-${field}`;
  const spec = getCustomContentField(activeCat, field);
  const fieldValue = draft[field];
  const truth = hasAuthoredValue(fieldValue)
    ? contentFieldTruth(activeCat, field, fieldValue)
    : contentFieldTruth(activeCat, field);
  const grouped = spec?.type === 'boolean'
    || (
      spec?.type === 'string-or-string-list'
      && Array.isArray(spec.values)
    );
  const heading = (
    <span id={headingId} style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      flexWrap: 'wrap',
      marginBottom: 2,
    }}>
      {fieldLabel(field)}
      <FieldLabelBadge
        kind={truth.label}
      />
    </span>
  );
  const labelStyle = {
    fontSize: chromeFontSize(FS.xxs, mobile),
    fontWeight: 700,
    color: INK,
  };
  const control = (
    <CustomContentFieldControl
      activeCat={activeCat}
      customContent={customContent}
      draft={draft}
      field={field}
      labelledBy={headingId}
      setDraft={setDraft}
    />
  );

  return (
    <div>
      {grouped ? (
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={labelStyle}>{heading}</legend>
          {control}
        </fieldset>
      ) : (
        <>
          <div style={labelStyle}>{heading}</div>
          {control}
        </>
      )}
      {FIELD_HINTS[field] && (
        <div style={{
          fontSize: proseFontSize(FS.micro, mobile),
          color: SEC,
          fontStyle: 'italic',
          marginTop: 2,
          lineHeight: 1.4,
        }}>
          {FIELD_HINTS[field]}
        </div>
      )}
      <CharsetFieldRejections
        field={field}
        rejections={charsetRejections}
        draft={draft}
        setDraft={setDraft}
      />
    </div>
  );
}

export default function CustomContentEditor({
  activeCat,
  catDef,
  charsetRejections = [],
  customContent,
  definitionReady,
  draft,
  editingId,
  forgeManualSample,
  sampleGated = false,
  handleSave,
  manualInterpretation,
  manualSample,
  manualSampleBusy,
  manualSampleError,
  resetDraft,
  saveBusy,
  setDraft,
}) {
  const mobile = useIsMobile();
  const singular = (catDef.singular || catDef.label.slice(0, -1)).toLowerCase();
  const missingFields = emptyRequiredFields(activeCat, catDef.fields, draft).map(fieldLabel);
  const renderField = field => (
    <EditorField
      key={field}
      activeCat={activeCat}
      charsetRejections={charsetRejections}
      customContent={customContent}
      draft={draft}
      field={field}
      setDraft={setDraft}
    />
  );

  return (
    <div style={PART}>
      <div style={PART_HEAD}>
        {editingId ? 'Edit item' : `New custom ${singular}`}
      </div>
      {activeCat === 'deities' && (
        <div style={{
          fontSize: proseFontSize(FS.xs, mobile),
          color: SEC,
          lineHeight: 1.5,
          marginBottom: 8,
        }}>
          {td('form.intro')}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {catDef.fields.map(renderField)}
      </div>

      {activeCat === 'deities' && (
        <>
          <div style={{
            fontSize: proseFontSize(FS.micro, mobile),
            color: MUT,
            fontStyle: 'italic',
            marginTop: 6,
            lineHeight: 1.4,
          }}>
            {td('form.temperNote')}
          </div>
          <DeityEffectPreview draft={draft} />
        </>
      )}

      {Array.isArray(catDef.dependencies) && catDef.dependencies.length > 0 && (
        <DependenciesSection
          deps={catDef.dependencies}
          draft={draft}
          setDraft={setDraft}
        />
      )}

      {draft.name && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          marginTop: 10,
        }}>
          <ContentInterpretation interpretation={manualInterpretation} />
          <LaunchGatedExport gated={sampleGated} sentence={CONTENT_PREVIEW_ABSENT}>
          <Button
            variant="secondary"
            size="sm"
            busy={manualSampleBusy}
            disabled={manualSampleBusy || !definitionReady}
            onClick={forgeManualSample}
            style={{ alignSelf: 'flex-start' }}
          >
            Forge unsaved sample
          </Button>
          </LaunchGatedExport>
          {manualSampleError && (
            <div
              role="alert"
              style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUT, fontFamily: sans }}
            >
              {manualSampleError}
            </div>
          )}
          <ContentSampleReceipt sample={manualSample} />
        </div>
      )}

      <CustomContentCommitControls
        definitionReady={definitionReady}
        handleSave={handleSave}
        missingFields={missingFields}
        resetDraft={resetDraft}
        saveBusy={saveBusy}
      />
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 206, 207; at the end of the file, so no cited line moves
