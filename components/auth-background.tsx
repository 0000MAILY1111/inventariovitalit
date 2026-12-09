import type { CSSProperties, ReactNode } from 'react'

function Leaf({ className, style }: { className: string; style?: CSSProperties }) {
  return <svg aria-hidden viewBox="0 0 200 260" className={`pointer-events-none absolute ${className}`} style={style}><defs><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7ccf4a" /><stop offset="1" stopColor="#1f7a35" /></linearGradient></defs><path d="M100 4C170 60 196 140 100 256 4 140 30 60 100 4Z" fill="url(#lf)" /><path d="M100 30V240" stroke="#ffffff55" strokeWidth="3" /></svg>
}

export function AuthBackground({ children }: { children: ReactNode }) {
  return <main className="relative grid min-h-screen place-items-center overflow-hidden bg-gradient-to-br from-[#f4faf3] via-[#d7efd4] to-[#9fdc8b] p-4">
    <Leaf className="-left-10 top-10 h-72 rotate-[-35deg] opacity-80 blur-[6px]" />
    <Leaf className="-left-6 top-[55%] h-80 rotate-[20deg] opacity-90 blur-[2px]" />
    <Leaf className="-right-4 -top-6 h-64 rotate-[35deg] opacity-90 blur-[1px]" />
    <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-20 h-[28rem] w-[80%] rounded-[50%] bg-gradient-to-r from-[#2f8f4e] to-[#8fd57a] opacity-80" />
    <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-32 h-80 w-[60%] rounded-[50%] bg-[#b6e8a4]/70" />
    {children}
  </main>
}

