// One pointer drag at a time (WR8, review I-16/I-17). The listeners exist only while something is dragged and
// are on the window, so a fast pointer, or a handle that is drawn anew meanwhile, does not lose the drag.

type PointerDrag = {
  pointerId: number;
  target: Element;
  onMove: (clientX: number, clientY: number) => void;
  onEnd?: () => void;
};

let stopActiveDrag: (() => void) | null = null;

/** Returns a function that ends the drag; calling it again does nothing. */
export const startPointerDrag = ({ pointerId, target, onMove, onEnd }: PointerDrag) => {
  stopActiveDrag?.();

  try {
    target.setPointerCapture(pointerId);
  } catch {
    // The pointer is already released; the window listeners work without the capture.
  }

  const stop = () => {
    if (stopActiveDrag !== stop) return;
    stopActiveDrag = null;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', stop);
    onEnd?.();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    // The release can get lost, for example behind a context menu.
    if (event.pointerType === 'mouse' && event.buttons === 0) {
      stop();
      return;
    }
    event.preventDefault();
    onMove(event.clientX, event.clientY);
  };
  const release = (event: PointerEvent) => {
    if (event.pointerId === pointerId) stop();
  };

  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', stop);
  stopActiveDrag = stop;
  return stop;
};
