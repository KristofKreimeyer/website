import type { FocusEvent, PointerEvent } from 'react';

/** Zeiger über dem Element (Touch zählt nicht: dort gibt es kein Überfahren). */
export function hoverHandlers(set: (on: boolean) => void) {
  return {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType !== 'touch') set(true);
    },
    onPointerLeave: () => set(false),
  };
}

/** Fokus nur bei Tastaturbedienung (`:focus-visible`), nicht bei Mausklick. */
export function keyboardFocusHandlers(set: (on: boolean) => void) {
  return {
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(':focus-visible')) set(true);
    },
    onBlur: () => set(false),
  };
}
