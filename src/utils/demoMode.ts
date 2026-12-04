/**
 * Gates demo auto-login and evaluator controls behind explicit opt-in:
 * VITE_ENABLE_DEMO_MODE=true or ?demo=true URL parameter.
 */
export const isDemoModeEnabled = (): boolean => {
  if (import.meta.env.VITE_ENABLE_DEMO_MODE === 'true') return true;
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('demo') === 'true';
    } catch {
      return false;
    }
  }
  return false;
};
