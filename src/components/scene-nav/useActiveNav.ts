import { useCallback, useReducer } from 'react';
import type { NavId } from '../../data/nav';

export type Source = 'hover' | 'focus';
export type SetActive = (source: Source, id: NavId | null) => void;

interface State {
  hover: NavId | null;
  focus: NavId | null;
  last: Source;
}

function reducer(state: State, { source, id }: { source: Source; id: NavId | null }): State {
  const last = id ? source : state.last;
  return source === 'hover' ? { ...state, hover: id, last } : { ...state, focus: id, last };
}

/** Die letzte Eingabe gewinnt; endet sie, gilt wieder die andere. */
export function useActiveNav() {
  const [state, dispatch] = useReducer(reducer, { hover: null, focus: null, last: 'focus' });
  const activeId = state[state.last] ?? state.hover ?? state.focus;
  const setActive = useCallback<SetActive>((source, id) => dispatch({ source, id }), []);
  return { activeId, setActive };
}
