/**
 * Time formatting utility for human-made feel. Never shows raw ISO dates.
 */
export function formatRelativeTime(timestamp: number | Date | string): string {
  const date = typeof timestamp === 'number' 
    ? timestamp 
    : typeof timestamp === 'string' 
      ? new Date(timestamp).getTime() 
      : timestamp.getTime();

  const now = Date.now();
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 45) return 'just now';
  if (diffSec < 90) return '1 min ago';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} min ago`;
  if (diffSec < 7200) return '1 hr ago';
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hrs ago`;
  
  // Return readable clock time e.g. "8:34 AM"
  const d = new Date(date);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
}
