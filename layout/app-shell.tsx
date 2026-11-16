'use client'

import { useState } from 'react'
import { ModalHost } from '@/components/modals/modal-host'
import { Footer } from './footer'
import { Sidebar } from './sidebar'
import { Toast } from './toast'
import { Topbar } from './topbar'

export function AppShell({ children }: { children: React.ReactNode }) {
  const [menu, setMenu] = useState(false)
  return <div className="flex min-h-screen bg-white text-hbl-deep">
    <Sidebar open={menu} onClose={() => setMenu(false)} />
    <div className="flex min-w-0 flex-1 flex-col">
      <Topbar onMenu={() => setMenu(true)} />
      <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 md:px-8">
        {children}
        <Footer />
      </main>
    </div>
    <Toast />
    <ModalHost />
  </div>
}
