"use client";

import { useEffect, useRef } from "react";

/** Tilt 3D sutil al pasar el mouse — solo con puntero fino (se ignora en touch). */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const MAX = 5;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    el.classList.add("has-tilt");

    function loop() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      el!.style.setProperty("--rx", `${cx.toFixed(2)}deg`);
      el!.style.setProperty("--ry", `${cy.toFixed(2)}deg`);
      raf = Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05 ? requestAnimationFrame(loop) : 0;
    }

    function onMove(e: MouseEvent) {
      const r = el!.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tx = -py * MAX;
      ty = px * MAX;
      if (!raf) raf = requestAnimationFrame(loop);
    }
    function onLeave() {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    }

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
