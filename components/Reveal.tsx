"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealed(true);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -2% 0px" }
    );
    io.observe(el);

    // Red de seguridad: si por algún motivo el observer no dispara, igual mostramos el contenido.
    const timeout = setTimeout(() => {
      if (el.getBoundingClientRect().top < window.innerHeight) setRevealed(true);
    }, 6000);

    return () => {
      io.disconnect();
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div ref={ref} data-reveal className={`${className}${revealed ? " is-revealed" : ""}`}>
      {children}
    </div>
  );
}
