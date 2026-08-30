import { useEffect } from 'react';
import { useScrollStore } from '../lib/scrollStore';

const navigationKeys = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'a',
  'd',
  'w',
  's',
]);

function isEditableTarget(target) {
  return (
    target instanceof HTMLElement &&
    (
      target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(
        target.tagName
      )
    )
  );
}

export function useKeyboardNavigation(lenisRef) {
  const setKeyboard = useScrollStore(
    (s) => s.setKeyboard
  );

  useEffect(() => {
    const pressed = new Set();

    function updateKeyboard() {
      const left =
        pressed.has('ArrowLeft') ||
        pressed.has('a');

      const right =
        pressed.has('ArrowRight') ||
        pressed.has('d');

      const forward =
        pressed.has('ArrowUp') ||
        pressed.has('w');

      const backward =
        pressed.has('ArrowDown') ||
        pressed.has('s');

      setKeyboard({
        x: Number(right) - Number(left),
        y: Number(forward) - Number(backward),
      });
    }

    function handleKeyDown(event) {
      if (
        isEditableTarget(event.target) ||
        !navigationKeys.has(event.key)
      ) {
        return;
      }

      event.preventDefault();

      pressed.add(event.key);
      updateKeyboard();
    }

    function handleKeyUp(event) {
      if (!navigationKeys.has(event.key)) {
        return;
      }

      pressed.delete(event.key);
      updateKeyboard();
    }

    window.addEventListener(
      'keydown',
      handleKeyDown,
      { passive: false }
    );

    window.addEventListener(
      'keyup',
      handleKeyUp
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );

      window.removeEventListener(
        'keyup',
        handleKeyUp
      );

      setKeyboard({
        x: 0,
        y: 0,
      });
    };
  }, [lenisRef, setKeyboard]);
}