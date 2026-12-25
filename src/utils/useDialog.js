// Makes a pop-up usable from the keyboard and with a screen reader: focus moves
// into it, Tab stays inside, Escape closes it, and focus then goes back to where
// it was. Spread the returned props on the pop-up's box.

import { useEffect, useRef } from "react";

const FOCUSABLE = "a[href], button:not([disabled]), input, select, textarea, iframe, video[controls]";

export function useDialog(isOpen, onClose, label) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;
    const before = document.activeElement;
    ref.current?.focus();

    const onKeyDown = (event) => {
      const box = ref.current;
      if (event.key === "Escape") close.current();
      if (event.key !== "Tab" || !box) return;
      const items = [...box.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (event.shiftKey && (at === first || at === box)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && at === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      before?.focus?.();
    };
  }, [isOpen]);

  return { ref, role: "dialog", "aria-modal": true, "aria-label": label, tabIndex: -1 };
}
