/**
 * memoPanel — React.memo for dashboard panels that ignores callback identity.
 *
 * App re-renders on every clock tick and every feed update, and the layouts
 * pass panels fresh inline callbacks (`onOpenFilters={() => ...}`) and fresh
 * hook-result objects each time. Plain React.memo can't skip anything then,
 * so every panel redraws (and re-runs its translations) once a second.
 *
 * memoPanel compares props like React.memo, with two relaxations:
 *  - a function prop that changed identity counts as unchanged. The panel
 *    gets a stable proxy that always calls the newest function, so callbacks
 *    never go stale even when the render is skipped.
 *  - a plain-object prop (a hook result, an inline style) counts as unchanged
 *    when its own fields are all identical (one level deep).
 *
 * `t` is excluded from the function rule so a language change still redraws.
 */
import { createElement, memo, useRef } from 'react';

const ALWAYS_COMPARE = new Set(['t', 'children']);

const isPlainObject = (v) => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;

function shallowFieldsEqual(a, b) {
  if (!isPlainObject(a) || !isPlainObject(b)) return false;
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  for (const k of ka) {
    if (!Object.prototype.hasOwnProperty.call(b, k) || !Object.is(a[k], b[k])) return false;
  }
  return true;
}

export function panelPropsEqual(prev, next) {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  for (const k of keys) {
    const a = prev[k];
    const b = next[k];
    if (Object.is(a, b)) continue;
    if (!ALWAYS_COMPARE.has(k) && typeof a === 'function' && typeof b === 'function') continue;
    if (shallowFieldsEqual(a, b)) continue;
    return false;
  }
  return true;
}

export function memoPanel(Component) {
  if (!Component || Component.__ohcMemoPanel) return Component;

  // Latest props for each mounted panel, found from whichever props object
  // React compares against next (the skipped render's or the rendered one's).
  const latestByProps = new WeakMap();

  function MemoPanel(props) {
    const latest = useRef(null);
    if (latest.current === null) latest.current = { props, proxies: {} };
    latest.current.props = props;
    latestByProps.set(props, latest.current);

    const passed = {};
    for (const k of Object.keys(props)) {
      const v = props[k];
      if (typeof v === 'function' && !ALWAYS_COMPARE.has(k)) {
        let proxy = latest.current.proxies[k];
        if (!proxy) {
          const box = latest.current;
          proxy = (...args) => {
            const fn = box.props[k];
            return typeof fn === 'function' ? fn(...args) : undefined;
          };
          box.proxies[k] = proxy;
        }
        passed[k] = proxy;
      } else {
        passed[k] = v;
      }
    }
    return createElement(Component, passed);
  }

  const Memoized = memo(MemoPanel, (prev, next) => {
    if (!panelPropsEqual(prev, next)) return false;
    // Skipping this render: point the proxies at the new callbacks.
    const box = latestByProps.get(prev);
    if (box) {
      box.props = next;
      latestByProps.set(next, box);
    }
    return true;
  });
  MemoPanel.displayName = `MemoPanel(${Component.displayName || Component.name || 'Component'})`;
  Memoized.__ohcMemoPanel = true;
  return Memoized;
}

export default memoPanel;
