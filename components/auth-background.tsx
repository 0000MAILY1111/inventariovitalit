import type { CSSProperties, ReactNode } from 'react'

const falling = [
  { left: '4%', size: 56, delay: -2, duration: 16, blur: 0, opacity: 0.85 },
  { left: '12%', size: 84, delay: -9, duration: 22, blur: 3, opacity: 0.7 },
  { left: '21%', size: 44, delay: -5, duration: 14, blur: 0, opacity: 0.9 },
  { left: '30%', size: 70, delay: -13, duration: 19, blur: 2, opacity: 0.75 },
  { left: '39%', size: 52, delay: -7, duration: 17, blur: 0, opacity: 0.85 },
  { left: '48%', size: 96, delay: -17, duration: 25, blur: 5, opacity: 0.55 },
  { left: '57%', size: 46, delay: -3, duration: 15, blur: 0, opacity: 0.9 },
  { left: '65%', size: 74, delay: -11, duration: 21, blur: 2, opacity: 0.75 },
  { left: '74%', size: 54, delay: -6, duration: 18, blur: 0, opacity: 0.85 },
  { left: '82%', size: 90, delay: -15, duration: 24, blur: 4, opacity: 0.6 },
  { left: '90%', size: 48, delay: -1, duration: 16, blur: 0, opacity: 0.9 },
  { left: '96%', size: 66, delay: -10, duration: 20, blur: 2, opacity: 0.75 },
]

function Leaf({ className, style }: { className: string; style?: CSSProperties }) {
  return <svg aria-hidden viewBox="0 0 200 260" className={`pointer-events-none absolute ${className}`} style={style}><path d="M100 4C170 60 196 140 100 256 4 140 30 60 100 4Z" fill="url(#lf)" /><path d="M100 30V240" stroke="#ffffff55" strokeWidth="3" /></svg>
}

export function AuthBackground({ children }: { children: ReactNode }) {
  return <main className="relative grid min-h-screen place-items-center overflow-hidden bg-gradient-to-br from-[#f4faf3] via-[#d7efd4] to-[#9fdc8b] p-4">
    <svg aria-hidden width="0" height="0" className="absolute"><defs><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7ccf4a" /><stop offset="1" stopColor="#1f7a35" /></linearGradient></defs></svg>
    <Leaf className="-left-10 top-10 h-72 rotate-[-35deg] opacity-80 blur-[6px]" />
    <Leaf className="-left-6 top-[55%] h-80 rotate-[20deg] opacity-90 blur-[2px]" />
    <Leaf className="-right-4 -top-6 h-64 rotate-[35deg] opacity-90 blur-[1px]" />
    <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-20 h-[28rem] w-[80%] rounded-[50%] bg-gradient-to-r from-[#2f8f4e] to-[#8fd57a] opacity-80" />
    <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-32 h-80 w-[60%] rounded-[50%] bg-[#b6e8a4]/70" />
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {falling.map((l, i) => (
        <span
          key={i}
          className="leaf-fall absolute top-0"
          style={{ left: l.left, animationDuration: `${l.duration}s`, animationDelay: `${l.delay}s`, opacity: l.opacity, filter: l.blur ? `blur(${l.blur}px)` : undefined }}
        >
          <svg viewBox="0 0 200 260" className="leaf-sway block" style={{ height: l.size, animationDuration: `${4 + (i % 4)}s`, animationDelay: `${-i}s` }}>
            <path d="M100 4C170 60 196 140 100 256 4 140 30 60 100 4Z" fill="url(#lf)" />
            <path d="M100 30V240" stroke="#ffffff55" strokeWidth="3" />
          </svg>
        </span>
      ))}
    </div>
    <div className="relative z-10 grid w-full place-items-center">{children}</div>
  </main>
}
