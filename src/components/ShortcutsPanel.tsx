interface ShortcutsPanelProps {
  onClose: () => void;
}

const SHORTCUTS: [keys: string, action: string][] = [
  ["Space", "Play / pause time"],
  ["← / →", "Step 1 day back / forward"],
  ["Shift + ← / →", "Step 30 days"],
  ["+ / −", "Zoom in / out"],
  ["F", "Open the body browser"],
  ["?", "Toggle this panel"],
  ["Esc", "Close panels"],
];

export function ShortcutsPanel({ onClose }: ShortcutsPanelProps) {
  return (
    <aside className="panel shortcuts-panel" aria-label="Keyboard shortcuts">
      <div className="browser-head">
        <h2>Keyboard</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close shortcuts">
          ×
        </button>
      </div>
      <dl>
        {SHORTCUTS.map(([keys, action]) => (
          <div key={keys}>
            <dt>{keys}</dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
