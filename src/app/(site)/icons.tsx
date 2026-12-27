import type { ReactNode } from 'react'

const paths: Record<string, ReactNode> = {
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
  log: <><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/></>,
  backup: <><path d="M4 4h16v5H4zm1 5v11h14V9m-9 4h4"/></>,
  plugins: <path d="M4 8h5V6a3 3 0 0 1 6 0v2h5v4h-2a2 2 0 0 0 0 4h2v4h-5v-2a3 3 0 0 0-6 0v2H4Z"/>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
  external: <path d="M7 17 17 7M7 7h10v10"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.5"/></>,
}

export function Icon({name, size = 20}: {name: keyof typeof paths; size?: number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
