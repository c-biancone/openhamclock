/**
 * LiveClockText — HH:MM:SS text that ticks on its own (useSecondTick), so the
 * header clocks keep time without the whole dashboard redrawing each second.
 * Formats exactly like useTimeState's utcTime / localTime.
 */
import { useMemo } from 'react';
import useSecondTick from '../hooks/app/useSecondTick.js';

export default function LiveClockText({ kind = 'utc', timeZone = '', use12Hour = false }) {
  const now = useSecondTick();
  const fmt = useMemo(() => {
    if (kind === 'utc') return null;
    const opts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: use12Hour };
    if (timeZone) {
      try {
        new Intl.DateTimeFormat(undefined, { timeZone });
        opts.timeZone = timeZone;
      } catch {
        /* invalid zone: browser local time, as useTimeState does */
      }
    }
    return new Intl.DateTimeFormat(undefined, opts);
  }, [kind, timeZone, use12Hour]);

  return kind === 'utc' ? now.toISOString().substr(11, 8) : fmt.format(now);
}
