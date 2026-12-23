"use client";

import { useEffect } from "react";

export default function InteractionProvider() {
  useEffect(() => {
    const touch = () => {};
    let pressed;
    const release = () => {
      pressed?.removeAttribute("data-pressed");
      pressed = null;
    };
    const down = (event) => {
      if (!["Enter", " "].includes(event.key)) return;
      const button = event.target.closest("button.t-press:not(:disabled)");
      if (!button) return;
      release();
      pressed = button;
      button.setAttribute("data-pressed", "true");
    };
    document.addEventListener("touchstart", touch, { passive: true });
    document.addEventListener("keydown", down);
    document.addEventListener("keyup", release);
    document.addEventListener("focusout", release);
    window.addEventListener("blur", release);
    return () => {
      release();
      document.removeEventListener("touchstart", touch);
      document.removeEventListener("keydown", down);
      document.removeEventListener("keyup", release);
      document.removeEventListener("focusout", release);
      window.removeEventListener("blur", release);
    };
  }, []);
  return null;
}
