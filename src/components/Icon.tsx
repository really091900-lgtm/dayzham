const paths: Record<string, React.ReactNode> = {
  crosshair: (<><circle cx="12" cy="12" r="9" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><circle cx="12" cy="12" r="1.5" /></>),
  shield: <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" />,
  coins: (<><ellipse cx="9" cy="7" rx="6" ry="3" /><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7" /><path d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.6-2.4-2.9-5.5-3" /></>),
  flame: <path d="M12 21c-4 0-7-2.7-7-6.5C5 10 9 8 9 3c3 2 4 4.5 4 7 1-1 1.5-2 1.5-3.5C17 8.5 19 11.5 19 14.5 19 18.3 16 21 12 21z" />,
  box: (<><path d="M3 7l9-4 9 4v10l-9 4-9-4V7z" /><path d="M3 7l9 4 9-4M12 11v10" /></>),
  zap: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  copy: (<><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" /></>),
  check: <path d="M5 12l5 5L20 7" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>),
  discord: <path d="M8 8.5c2.6-.9 5.4-.9 8 0M7.5 16c2.9 1.1 6.1 1.1 9 0M6 7l-1.5 8.5C6.5 17.5 8 18 8 18l1-2M18 7l1.5 8.5C17.5 17.5 16 18 16 18l-1-2M9.5 12.5h.01M14.5 12.5h.01" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

export function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {paths[name] ?? paths.box}
    </svg>
  );
}
