type IconProps = { size?: number; className?: string };

function Icon({ children, size = 20, className = "" }: IconProps & { children: React.ReactNode }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>{children}</svg>;
}

export const Mark = ({ size = 30 }: IconProps) => <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 23.5V8.5L16 3l10 5.5v15L16 29 6 23.5Z" stroke="currentColor" strokeWidth="1.5"/><path d="m6.6 8.8 9.4 5.1 9.4-5.1M16 14v14.1" stroke="currentColor" strokeWidth="1.5"/><circle cx="16" cy="14" r="2.2" fill="currentColor"/></svg>;
export const ArrowUpRight = (p: IconProps) => <Icon {...p}><path d="M7 17 17 7M8 7h9v9"/></Icon>;
export const ArrowRight = (p: IconProps) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6"/></Icon>;
export const Check = (p: IconProps) => <Icon {...p}><path d="m5 12 4 4L19 6"/></Icon>;
export const Shield = (p: IconProps) => <Icon {...p}><path d="M12 3 19 6v5c0 4.4-2.8 8.3-7 10-4.2-1.7-7-5.6-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/></Icon>;
export const Scan = (p: IconProps) => <Icon {...p}><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3"/></Icon>;
export const Scale = (p: IconProps) => <Icon {...p}><path d="M12 4v16M5 8h14M5 8l-3 6h6l-3-6ZM19 8l-3 6h6l-3-6ZM8 20h8"/></Icon>;
export const Receipt = (p: IconProps) => <Icon {...p}><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h6M8 16h4"/></Icon>;
export const Activity = (p: IconProps) => <Icon {...p}><path d="M3 12h4l2-6 4 12 2-6h6"/></Icon>;
export const Menu = (p: IconProps) => <Icon {...p}><path d="M4 7h16M4 12h16M4 17h16"/></Icon>;
export const Plus = (p: IconProps) => <Icon {...p}><path d="M12 5v14M5 12h14"/></Icon>;
export const Lock = (p: IconProps) => <Icon {...p}><rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></Icon>;
export const Pause = (p: IconProps) => <Icon {...p}><path d="M8 5v14M16 5v14"/></Icon>;
export const Play = (p: IconProps) => <Icon {...p}><path d="m8 5 10 7-10 7V5Z"/></Icon>;
export const ChevronDown = (p: IconProps) => <Icon {...p}><path d="m6 9 6 6 6-6"/></Icon>;
export const Download = (p: IconProps) => <Icon {...p}><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></Icon>;
export const Printer = (p: IconProps) => <Icon {...p}><path d="M6 9V4h12v5M6 17H4a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2M6 14h12v6H6z"/></Icon>;
export const X = (p: IconProps) => <Icon {...p}><path d="m6 6 12 12M18 6 6 18"/></Icon>;
