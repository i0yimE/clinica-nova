const PATHS: Record<string, React.ReactNode> = {
  tooth: <path d="M12 3c-2.1 0-3.2 1.1-4.3 1.1-1.4 0-2.7-1-4-.4-1.6.8-1.8 3-1.2 5 .5 1.8 1.1 2.6 1.4 4.9.3 2.1.7 5.4 2.5 5.4 1.6 0 1.5-3.4 2.2-4.9.4-.9.9-1.4 1.4-1.4s1 .5 1.4 1.4c.7 1.5.6 4.9 2.2 4.9 1.8 0 2.2-3.3 2.5-5.4.3-2.3.9-3.1 1.4-4.9.6-2 .4-4.2-1.2-5-1.3-.6-2.6.4-4 .4-.5 0-1-.2-1.6-.5-.5-.3-1-.6-1.7-.6Z" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />,
  "tooth-shine": <>
    <path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" />
    <path d="M19 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" />
  </>,
  smile: <>
    <path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" />
    <path d="M19 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" />
  </>,
  braces: <>
    <path d="M4 9c1.5 1.2 3 1.8 8 1.8s6.5-.6 8-1.8M6 9v2.4M9.6 9.6v2.8M12 9.8v3M14.4 9.6v2.8M18 9v2.4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M5 9c0-3 3-5.5 7-5.5s7 2.5 7 5.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </>,
  root: <path d="M8 4c0 3-1.5 3.4-1.5 6.4 0 2.6.9 3 .9 5.6 0 2 .6 4 1.6 4s1-2 1-3.6 .4-2.4 1-2.4 1 1 1 2.6.2 3.4 1 3.4 1.6-2 1.6-4c0-2.6.9-3 .9-5.6C15.5 7.4 14 7 14 4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />,
  face: <>
    <circle cx={12} cy={12} r={8} fill="none" stroke="currentColor" strokeWidth={1.5} />
    <path d="M9 11h.01M15 11h.01" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    <path d="M9 15.2c.9.8 1.9 1.2 3 1.2s2.1-.4 3-1.2" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </>,
  droplet: <path d="M12 3.5c2.6 3.4 6 7.7 6 11.2a6 6 0 1 1-12 0c0-3.5 3.4-7.8 6-11.2Z" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />,
  leaf: <>
    <path d="M5 19c-1-6 2-13.5 14-14 .6 9-4 13-9 14-2 .4-4 .5-5 0Z" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    <path d="M6 18c3-3.5 6-6.5 12-11.5" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
  </>,
  wave: <path d="M2 12c1.5-3 3-4.5 4.5-4.5S9 9 10.5 12s3 4.5 4.5 4.5S17.5 15 19 12s3-4.5 4.5-4.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />,
  calendar: <>
    <rect x={3.5} y={5} width={17} height={15.5} rx={2} fill="none" stroke="currentColor" strokeWidth={1.5} />
    <path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </>,
  clock: <>
    <circle cx={12} cy={12} r={8.3} fill="none" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </>,
  check: <path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />,
  "chevron-down": <path d="M5.5 9l6.5 6.5L18.5 9" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />,
  "chevron-left": <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />,
  "chevron-right": <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />,
  close: <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />,
  whatsapp: <>
    <path d="M12 3.5a8.4 8.4 0 0 0-7.2 12.7L4 20.5l4.4-1.2A8.4 8.4 0 1 0 12 3.5Z" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" />
    <path d="M8.7 8.6c-.3.6-.4 1.4.4 2.7 1 1.7 2.4 3 4 3.6 1.1.4 1.7.2 2.1-.1.3-.2.5-.7.5-1.1 0-.2-.1-.3-.3-.4l-1.6-.8c-.2-.1-.4 0-.5.1l-.4.5c-.1.2-.3.2-.5.1-.7-.3-1.9-1.2-2.4-2.2-.1-.2-.1-.4.1-.5l.5-.5c.1-.1.2-.3.1-.5l-.7-1.7c-.1-.2-.3-.3-.5-.3-.4 0-.7.1-.8.2Z" fill="currentColor" stroke="none" />
  </>,
  pin: <>
    <path d="M12 21s7-6.4 7-11.5A7 7 0 0 0 5 9.5C5 14.6 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    <circle cx={12} cy={9.5} r={2.4} fill="none" stroke="currentColor" strokeWidth={1.4} />
  </>,
  phone: <path d="M6.5 3.5h2.8l1.4 4-2 1.6a11 11 0 0 0 6.2 6.2l1.6-2 4 1.4v2.8c0 1-.8 1.7-1.8 1.6-7-1-12.5-6.5-13.5-13.5-.1-1 .6-1.8 1.3-1.6Z" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" />,
  mail: <>
    <rect x={3.5} y={5.5} width={17} height={13} rx={2} fill="none" stroke="currentColor" strokeWidth={1.5} />
    <path d="M4.5 6.5l7.5 6 7.5-6" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </>,
  instagram: <>
    <rect x={3.5} y={3.5} width={17} height={17} rx={5} fill="none" stroke="currentColor" strokeWidth={1.5} />
    <circle cx={12} cy={12} r={4} fill="none" stroke="currentColor" strokeWidth={1.5} />
    <circle cx={17} cy={7} r={1} fill="currentColor" stroke="none" />
  </>,
  facebook: <path d="M14 21v-7h2.4l.4-3H14V9c0-.9.2-1.5 1.6-1.5H17V4.8c-.3 0-1.2-.1-2.3-.1-2.3 0-3.7 1.4-3.7 3.9V11H8.5v3H11v7Z" fill="currentColor" stroke="none" />,
  shield: <>
    <path d="M12 3.5 19 6v5.5c0 5-3 8-7 9.5-4-1.5-7-4.5-7-9.5V6Z" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    <path d="M9 12l2 2 4-4.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </>,
  send: <path d="M4 12l16-7-4.5 16-4-6.5L4 12Z" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />,
  bot: <>
    <rect x={4} y={8} width={16} height={12} rx={3} fill="none" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 8V4M9 4h6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <circle cx={9} cy={14} r={1.2} fill="currentColor" stroke="none" />
    <circle cx={15} cy={14} r={1.2} fill="currentColor" stroke="none" />
  </>,
};

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 20,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {PATHS[name]}
    </svg>
  );
}
