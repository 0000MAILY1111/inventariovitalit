import { Toast } from './toast'
import { StoreFooter } from './store-footer'
import { StoreHeader } from './store-header'

export function StoreShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-white text-[#123a27]">
    <StoreHeader />
    <main className="mx-auto max-w-[1400px] px-4 md:px-8">{children}</main>
    <StoreFooter />
    <Toast />
  </div>
}
