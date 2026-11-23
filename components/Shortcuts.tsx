/** Keyboard shortcut hints shown under the main JSON editor. */
export function Shortcuts() {
  return (
    <p className="shortcuts">
      <span><kbd>Ctrl</kbd> <kbd>Enter</kbd> Validate</span>
      <span><kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>F</kbd> Format</span>
      <span><kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>M</kbd> Minify</span>
      <span><kbd>Ctrl</kbd> <kbd>Z</kbd> Undo</span>
    </p>
  );
}
