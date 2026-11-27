'use client'

import type { ReactNode } from 'react'
import CountUp from 'react-countup'
import { motion, useReducedMotion } from 'motion/react'

export function Count({ end, decimals = 0, prefix, suffix, duration = 1.2 }: { end: number; decimals?: number; prefix?: string; suffix?: string; duration?: number }) {
  const reduce = useReducedMotion()
  return <CountUp end={end} decimals={decimals} prefix={prefix} suffix={suffix} separator="," decimal="." duration={reduce ? 0 : duration} preserveValue />
}

export function Reveal({ children, delay = 0, y = 14, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion()
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay, ease: 'easeOut' }}>{children}</motion.div>
}
