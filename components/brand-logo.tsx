/* eslint-disable @next/next/no-img-element */

export function HerbalifeLogo({ className = 'h-7', white = false }: { className?: string; white?: boolean }) {
  return <img src="/herbalife-logo.png" alt="Herbalife" width={1280} height={354} className={`${className} w-auto`} style={white ? { filter: 'brightness(0) invert(1)' } : undefined} />
}

