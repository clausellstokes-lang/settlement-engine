/**
 * AnnotateToolbar — contextual toolbar for MAP_MODES.ANNOTATE.
 *
 * Lets the user pick a tool (select / label / marker / forest) and tune
 * the options for each tool (font size, color, marker icon, forest style).
 */

// `Trees` (not TreePine) deliberately: TerrainToolbar already bundles it in
// this same lazy map chunk, so the Forest tool adds zero new icon modules.
import { MousePointer2, Type, Pin, Trees, Trash2, Undo2, Redo2 } from 'lucide-react';
import { useStore } from '../../store';
import { ANNOTATE_TOOLS, FOREST_STYLES } from '../../store/mapSlice.js';
import { GOLD, INK, SECOND, BORDER, BORDER2, CARD, sans, FS, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import IconButton from '../primitives/IconButton.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

export default function AnnotateToolbar() {
  const mobile = useIsMobile();
  const annotateTool    = useStore(s => s.annotateTool);
  const setAnnotateTool = useStore(s => s.setAnnotateTool);
  const opts            = useStore(s => s.annotateOptions);
  const setOpt          = useStore(s => s.setAnnotateOption);
  const selectedId      = useStore(s => s.selectedAnnotationId);
  const selectedKind    = useStore(s => s.selectedAnnotationKind);
  const deleteLabel     = useStore(s => s.deleteLabel);
  const deleteMarker    = useStore(s => s.deleteMarker);
  const deleteForest    = useStore(s => s.deleteForest);
  const mapUndo         = useStore(s => s.mapUndo);
  const mapRedo         = useStore(s => s.mapRedo);
  const canUndo         = useStore(s => s.mapUndoStack.length > 0);
  const canRedo         = useStore(s => s.mapRedoStack.length > 0);

  function handleDelete() {
    if (!selectedId) return;
    // The selecting layer records which kind the id belongs to, so fire the
    // SINGLE correct deletion. Fallback to all-three only if the kind is
    // somehow absent (legacy selection) — deletes are id-scoped filters, so a
    // miss on the wrong layer is a harmless no-op.
    switch (selectedKind) {
      case 'label':  deleteLabel(selectedId); return;
      case 'marker': deleteMarker(selectedId); return;
      case 'forest': deleteForest(selectedId); return;
      default:
        deleteLabel(selectedId);
        deleteMarker(selectedId);
        deleteForest(selectedId);
    }
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap',
      padding: `${SP.sm}px ${SP.md}px`,
      background: CARD, border: `1px solid ${BORDER}`,
    }}>
      {/* Tool selector */}
      <div style={{
        display: 'flex', gap: 2, padding: 2,
        background: BORDER2,
      }}>
        <ToolButton
          active={annotateTool === ANNOTATE_TOOLS.SELECT}
          onClick={() => setAnnotateTool(ANNOTATE_TOOLS.SELECT)}
          Icon={MousePointer2}
          label="Select"
        />
        <ToolButton
          active={annotateTool === ANNOTATE_TOOLS.FOREST}
          onClick={() => setAnnotateTool(ANNOTATE_TOOLS.FOREST)}
          Icon={Trees}
          label="Forest"
        />
        <ToolButton
          active={annotateTool === ANNOTATE_TOOLS.MARKER}
          onClick={() => setAnnotateTool(ANNOTATE_TOOLS.MARKER)}
          Icon={Pin}
          label="Marker"
        />
        <ToolButton
          active={annotateTool === ANNOTATE_TOOLS.LABEL}
          onClick={() => setAnnotateTool(ANNOTATE_TOOLS.LABEL)}
          Icon={Type}
          label="Text"
        />
      </div>

      <div style={{ width: 1, height: 24, background: BORDER2 }} />

      {/* Per-tool options */}
      {annotateTool === ANNOTATE_TOOLS.LABEL && (
        <>
          <OptionLabel>Size</OptionLabel>
          <input
            type="range" min={8} max={48} step={1}
            value={opts.labelSize}
            onChange={e => setOpt('labelSize', Number(e.target.value))}
            aria-label="Size"
            style={{ width: 90, accentColor: GOLD }}
          />
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: SECOND, minWidth: 18 }}>{opts.labelSize}</span>
          <OptionLabel>Font</OptionLabel>
          <select
            value={opts.labelFont}
            onChange={e => setOpt('labelFont', e.target.value)}
            style={selectStyle(mobile)}
          >
            <option value="serif">Serif</option>
            <option value="'Crimson Text', serif">Crimson</option>
            <option value="fantasy">Fantasy</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="'Nunito', sans-serif">Nunito</option>
            <option value="sans-serif">Sans</option>
          </select>
          <OptionLabel>Color</OptionLabel>
          <input
            type="color"
            value={opts.labelColor}
            onChange={e => setOpt('labelColor', e.target.value)}
            aria-label="Color"
            style={{ width: 26, height: 22, border: `1px solid ${BORDER}`, cursor: 'pointer' }}
          />
        </>
      )}

      {annotateTool === ANNOTATE_TOOLS.MARKER && (
        <>
          <OptionLabel>Icon</OptionLabel>
          <select
            value={opts.markerIcon}
            onChange={e => setOpt('markerIcon', e.target.value)}
            style={selectStyle(mobile)}
          >
            <option value="pin">Pin</option>
            <option value="flag">Flag</option>
            <option value="skull">Skull</option>
            <option value="star">Star</option>
          </select>
          <OptionLabel>Color</OptionLabel>
          <input
            type="color"
            value={opts.markerColor}
            onChange={e => setOpt('markerColor', e.target.value)}
            aria-label="Color"
            style={{ width: 26, height: 22, border: `1px solid ${BORDER}`, cursor: 'pointer' }}
          />
        </>
      )}

      {annotateTool === ANNOTATE_TOOLS.FOREST && (
        <>
          <OptionLabel>Style</OptionLabel>
          <select
            value={opts.forestStyle}
            onChange={e => setOpt('forestStyle', e.target.value)}
            aria-label="Forest style"
            style={selectStyle(mobile)}
          >
            {/* the starting choice first, then A to Z, as every choice of this bar (LISTS 190) */}
            {[FOREST_STYLES[0], ...orderByName(FOREST_STYLES.slice(1), style => style)].map(style => (
              <option key={style} value={style}>
                {style.charAt(0).toUpperCase() + style.slice(1)}
              </option>
            ))}
          </select>
          <OptionLabel>Radius</OptionLabel>
          <input
            type="range" min={20} max={160} step={5}
            value={opts.forestRadius}
            onChange={e => setOpt('forestRadius', Number(e.target.value))}
            aria-label="Radius"
            style={{ width: 90, accentColor: GOLD }}
          />
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: SECOND, minWidth: 24 }}>{opts.forestRadius}</span>
          <OptionLabel>Density</OptionLabel>
          <input
            type="range" min={0.1} max={1} step={0.05}
            value={opts.forestDensity}
            onChange={e => setOpt('forestDensity', Number(e.target.value))}
            aria-label="Density"
            style={{ width: 90, accentColor: GOLD }}
          />
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: SECOND, minWidth: 24 }}>{opts.forestDensity.toFixed(2)}</span>
        </>
      )}

      <div style={{ flex: 1 }} />

      {/* Selection actions */}
      {selectedId && annotateTool === ANNOTATE_TOOLS.SELECT && (
        <Button
          variant="danger"
          size="sm"
          onClick={handleDelete}
          title="Delete selected annotation"
          icon={<Trash2 size={12} />}
        >
          Delete
        </Button>
      )}

      {/* Undo / Redo — disabled when their stack is empty so the available-action
          state is honest (P10). */}
      <IconButton Icon={Undo2} label="Undo" onClick={mapUndo} size="md" disabled={!canUndo} />
      <IconButton Icon={Redo2} label="Redo" onClick={mapRedo} size="md" disabled={!canRedo} />
    </div>
  );
}

function ToolButton({ active, onClick, Icon, label }) {
  return (
    <Button
      variant={active ? 'secondary' : 'ghost'}
      size="sm"
      onClick={onClick}
      title={label}
      icon={<Icon size={13} />}
      aria-pressed={active}
    >
      {label}
    </Button>
  );
}

function OptionLabel({ children }) {
  const mobile = useIsMobile();
  return (
    <span style={{
      fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: SECOND,
      textTransform: 'uppercase', letterSpacing: '0.04em',
    }}>
      {children}
    </span>
  );
}

const selectStyle = (mobile) => ({
  padding: '4px 8px',
  border: `1px solid ${BORDER}`,
  background: CARD,
  fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: INK,
  cursor: 'pointer',
});
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 190; at the end of the file, so no cited line moves
