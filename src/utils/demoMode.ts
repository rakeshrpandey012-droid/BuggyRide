export const DEMO_TOGGLE_EVENT = 'buggyride:demo-mode-changed';

function parseFlag(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value;
  if (typeof value !== 'string') return null;

  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') return true;
  if (normalized === 'false' || normalized === '0') return false;
  return null;
}

/**
 * Gates demo auto-login and evaluator controls behind explicit opt-in:
 * - VITE_ENABLE_DEMO_MODE=true or ?demo=true URL parameter.
 * - Explicit ?demo=false overrides the env flag for the current URL.
 */
export const isDemoModeEnabled = (): boolean => {
  const envEnabled = parseFlag(import.meta.env.VITE_ENABLE_DEMO_MODE) === true;

  if (typeof window !== 'undefined') {
    try {
      const searchStr =
        window.location.search ||
        (window.location.hash.includes('?')
          ? window.location.hash.slice(window.location.hash.indexOf('?'))
          : '');
      if (searchStr) {
        const params = new URLSearchParams(searchStr);
        const queryFlag = parseFlag(params.get('demo'));
        if (queryFlag !== null) {
          return queryFlag;
        }
      }
    } catch {
      return envEnabled;
    }
  }

  return envEnabled;
};