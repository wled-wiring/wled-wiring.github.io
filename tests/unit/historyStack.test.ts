import { describe, expect, it } from 'vitest';

import { createHistoryStack, type HistoryStackParams } from '../../src/utils/historyStack';

type State = { list: number[] };

const setup = (maxHistory = 100) => {
  let state: State = { list: [0] };
  const history = createHistoryStack<State>();
  const params: HistoryStackParams<State> = {
    getSnapshot: () => state,
    restoreSnapshot: (snapshot) => { state = snapshot; },
    isSameSnapshot: (a, b) => a === b,
    maxHistory,
  };
  return {
    history,
    params,
    value: () => state.list[0],
    current: () => state,
    set: (value: number) => { state = { list: [value] }; },
  };
};

describe('history stack', () => {
  it('keeps the snapshots themselves, not copies', () => {
    const { history, params, set, current } = setup();
    const first = current();
    history.take(params);
    set(1);
    const second = current();
    history.undo(params);
    expect(current()).toBe(first);
    history.redo(params);
    expect(current()).toBe(second);
  });

  it('adds no step while nothing changed', () => {
    const { history, params, value, set } = setup();
    expect(history.take(params)).toBe(true);
    expect(history.take(params)).toBe(false);
    set(1);
    history.undo(params);
    expect(value()).toBe(0);
    expect(history.canUndo()).toBe(false);
  });

  it('makes one step of all changes of one edit', () => {
    const { history, params, value, set } = setup();
    [1, 12, 123].forEach((next) => { history.recordEdit('length', params); set(next); });
    history.undo(params);
    expect(value()).toBe(0);
    history.redo(params);
    expect(value()).toBe(123);
  });

  it('starts a new step after the edit ended, another key, another step or undo', () => {
    const { history, params, value, set } = setup();
    const type = (key: string, next: number) => { history.recordEdit(key, params); set(next); };
    type('a', 1);
    history.endEdit();
    type('a', 2);
    type('b', 3);
    history.take(params);
    set(4);
    type('b', 5);
    [4, 3, 2, 1, 0].forEach((expected) => {
      history.undo(params);
      expect(value()).toBe(expected);
    });
    history.redo(params);
    type('b', 6);
    history.undo(params);
    expect(value()).toBe(1);
  });

  it('keeps redo until something is changed', () => {
    const { history, params, set } = setup();
    history.take(params);
    set(1);
    history.undo(params);
    history.endEdit();
    expect(history.canRedo()).toBe(true);
    history.recordEdit('a', params);
    expect(history.canRedo()).toBe(false);
  });

  it('drops the oldest steps and can be cleared', () => {
    const { history, params, value, set } = setup(2);
    [1, 2, 3].forEach((next) => { history.take(params); set(next); });
    history.undo(params);
    history.undo(params);
    expect(value()).toBe(1);
    expect(history.undo(params)).toBe(false);
    history.clear();
    expect(history.canRedo()).toBe(false);
  });
});
