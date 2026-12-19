/**
 * useSecondTick — one shared, second-aligned ticker for the few components
 * that really show seconds (header clocks, analog clock).
 *
 * With App on its slow (once a minute) tick, only these components redraw
 * each second, so a clock tick costs a text update instead of a whole
 * dashboard render, and the clock stops skipping seconds when the page is
 * busy. Returns the current display time (follows Time Shift) as a Date.
 */
import { useSyncExternalStore } from 'react';
import { displayNow, subscribeDisplayTime } from '../../utils/displayTime.js';

const listeners = new Set();
let timer = null;
let snapshot = displayNow();

function emit() {
  snapshot = displayNow();
  for (const fn of listeners) fn();
}

function schedule() {
  // Fire just after the next wall-clock second boundary.
  timer = setTimeout(
    () => {
      emit();
      schedule();
    },
    1000 - (Date.now() % 1000) + 5,
  );
}

let unsubShift = null;

function subscribe(fn) {
  listeners.add(fn);
  if (!timer) {
    snapshot = displayNow();
    schedule();
    unsubShift = subscribeDisplayTime(emit);
  }
  return () => {
    listeners.delete(fn);
    if (!listeners.size) {
      clearTimeout(timer);
      timer = null;
      unsubShift?.();
      unsubShift = null;
    }
  };
}

const getSnapshot = () => snapshot;

export default function useSecondTick() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
