import { useI18n } from "../i18n";
import { TranslationKey } from "../i18n/catalog";

interface ShortcutsPanelProps {
  onClose: () => void;
}

const SHORTCUTS: [keys: string, action: TranslationKey][] = [
  ["Space", "shortcut.play"],
  ["← / →", "shortcut.step"],
  ["Shift + ← / →", "shortcut.step30"],
  ["+ / −", "shortcut.zoom"],
  ["F", "shortcut.browser"],
  ["?", "shortcut.help"],
  ["Esc", "shortcut.escape"],
];

export function ShortcutsPanel({ onClose }: ShortcutsPanelProps) {
  const { t } = useI18n();
  return (
    <aside className="panel shortcuts-panel" aria-label={t("shortcuts.title")}>
      <div className="browser-head">
        <h2>{t("shortcuts.title")}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label={t("shortcuts.close")}>
          ×
        </button>
      </div>
      <dl>
        {SHORTCUTS.map(([keys, action]) => (
          <div key={keys}>
            <dt>{keys}</dt>
            <dd>{t(action)}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
