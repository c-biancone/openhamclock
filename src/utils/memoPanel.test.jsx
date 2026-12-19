import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function render(el) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(el));
  return {
    rerender: (next) => act(() => root.render(next)),
    getByText: (text) => [...container.querySelectorAll('*')].find((n) => n.textContent === text && !n.children.length),
  };
}
const fireEvent = { click: (node) => act(() => node.click()) };
import { memoPanel, panelPropsEqual } from './memoPanel.js';

describe('panelPropsEqual', () => {
  it('ignores callback identity but not t', () => {
    expect(panelPropsEqual({ a: 1, onX: () => 1 }, { a: 1, onX: () => 2 })).toBe(true);
    const t1 = () => 'a';
    const t2 = () => 'b';
    expect(panelPropsEqual({ t: t1 }, { t: t2 })).toBe(false);
  });

  it('compares plain objects one level deep', () => {
    const data = [1];
    expect(panelPropsEqual({ s: { data, loading: false } }, { s: { data, loading: false } })).toBe(true);
    expect(panelPropsEqual({ s: { data, loading: false } }, { s: { data, loading: true } })).toBe(false);
    expect(panelPropsEqual({ s: { data: [1] } }, { s: { data: [1] } })).toBe(false);
    expect(panelPropsEqual({ a: [1] }, { a: [1] })).toBe(false);
  });
});

describe('memoPanel', () => {
  it('skips redraws when only callbacks change, and calls the newest callback', () => {
    let renders = 0;
    const Panel = ({ label, onClick }) => {
      renders++;
      return <button onClick={() => onClick()}>{label}</button>;
    };
    const Wrapped = memoPanel(Panel);
    const calls = [];
    const { getByText, rerender } = render(<Wrapped label="x" onClick={() => calls.push(1)} />);
    rerender(<Wrapped label="x" onClick={() => calls.push(2)} />);
    rerender(<Wrapped label="x" onClick={() => calls.push(3)} />);
    expect(renders).toBe(1);
    fireEvent.click(getByText('x'));
    expect(calls).toEqual([3]);
    rerender(<Wrapped label="y" onClick={() => calls.push(4)} />);
    expect(renders).toBe(2);
    fireEvent.click(getByText('y'));
    expect(calls).toEqual([3, 4]);
  });

  it('redraws when a callback prop appears or disappears', () => {
    let renders = 0;
    const Panel = ({ onX }) => {
      renders++;
      return <span>{onX ? 'yes' : 'no'}</span>;
    };
    const Wrapped = memoPanel(Panel);
    const { getByText, rerender } = render(<Wrapped />);
    rerender(<Wrapped onX={() => {}} />);
    expect(getByText('yes')).toBeTruthy();
    expect(renders).toBe(2);
  });
});
