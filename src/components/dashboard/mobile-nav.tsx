'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  List,
  MessageSquare,
  Menu,
  X,
  Wallet,
  PieChart as PieChartIcon,
  BarChart2,
  Target,
  CheckSquare,
  HelpCircle,
  Settings,
  LogOut,
  Plus,
} from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import { DompiMascot } from '@/components/brand/dompi-mascot'

type MobileNavProps = {
  currentPath: string
  userEmail?: string
  onLogout: () => void
}

export default function MobileNav({
  currentPath,
  userEmail,
  onLogout,
}: MobileNavProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        setIsDrawerOpen(false)
      }
    }
    if (isDrawerOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDrawerOpen])

  const DRAWER_ITEMS = [
    { href: '/beranda', label: 'Jurnal Harian', icon: BookOpen },
    { href: '/transaksi', label: 'Semua Transaksi', icon: List },
    { href: '/chat', label: 'Chat AI Dompi', icon: MessageSquare, badge: 'AI' },
    { href: '/dompet', label: 'Dompet & Bank', icon: Wallet },
    { href: '/laporan', label: 'Laporan', icon: BarChart2 },
    { href: '/anggaran', label: 'Anggaran', icon: PieChartIcon },
    { href: '/target', label: 'Target Tabungan', icon: Target },
    { href: '/tagihan', label: 'Tagihan Rutin', icon: CheckSquare },
    { href: '/panduan', label: 'Panduan & Tips', icon: HelpCircle },
    { href: '/pengaturan', label: 'Pengaturan', icon: Settings },
  ]

  return (
    <>
      {/* Mobile Fixed Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-[#12243A] border-t-2 border-[#0F1B2D] dark:border-[#2A4766] z-40 px-3 flex items-center justify-around shadow-[0_-3px_0_#0F1B2D]">
        <Link
          href="/beranda"
          prefetch={true}
          className={`flex flex-col items-center gap-1 text-[11px] font-display transition py-1 px-2.5 rounded-lg ${
            currentPath === '/beranda'
              ? 'text-[#0E7C66] dark:text-[#34D3A5] font-extrabold'
              : 'text-[#4A5B6B] dark:text-[#9BB4CC] font-bold hover:text-[#0F1B2D] dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4 stroke-[2.3]" />
          <span>Jurnal</span>
        </Link>

        <Link
          href="/dompet"
          prefetch={true}
          className={`flex flex-col items-center gap-1 text-[11px] font-display transition py-1 px-2.5 rounded-lg ${
            currentPath === '/dompet'
              ? 'text-[#0E7C66] dark:text-[#34D3A5] font-extrabold'
              : 'text-[#4A5B6B] dark:text-[#9BB4CC] font-bold hover:text-[#0F1B2D] dark:hover:text-white'
          }`}
        >
          <Wallet className="w-4 h-4 stroke-[2.3]" />
          <span>Dompet</span>
        </Link>

        {/* Center Quick Action */}
        <Link
          href="/transaksi?action=create"
          prefetch={true}
          aria-label="Catat Cepat Transaksi"
          className="w-12 h-12 -mt-6 rounded-full bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] flex items-center justify-center shadow-[3px_3px_0_#0F1B2D] active:translate-y-0.5 transition"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
        </Link>

        <Link
          href="/chat"
          prefetch={true}
          className={`flex flex-col items-center gap-1 text-[11px] font-display transition py-1 px-2.5 rounded-lg ${
            currentPath === '/chat'
              ? 'text-[#0E7C66] dark:text-[#34D3A5] font-extrabold'
              : 'text-[#4A5B6B] dark:text-[#9BB4CC] font-bold hover:text-[#0F1B2D] dark:hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4 stroke-[2.3]" />
          <span>Bot AI</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Buka menu navigasi lainnya"
          className="flex flex-col items-center gap-1 text-[11px] font-display font-bold text-[#4A5B6B] dark:text-[#9BB4CC] hover:text-[#0F1B2D] dark:hover:text-white transition py-1 px-2.5 rounded-lg cursor-pointer"
        >
          <Menu className="w-4 h-4 stroke-[2.3]" />
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile Drawer Modal */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0F1B2D]/50 backdrop-blur-xs animate-fade-in"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />

          <div className="relative ml-auto w-4/5 max-w-xs h-full bg-[#F3FAF6] dark:bg-[#0B1522] border-l-2 border-[#0F1B2D] dark:border-[#2A4766] p-5 flex flex-col justify-between shadow-2xl z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b-2 border-[#0F1B2D] dark:border-[#2A4766]">
                <Link
                  href="/beranda"
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex items-center gap-2.5 py-1"
                >
                  <DompiMascot width={30} height={27} />
                  <span className="text-xl font-extrabold font-display text-[#0F1B2D] dark:text-[#F3FAF6]">
                    dompi.
                  </span>
                </Link>
                <div className="flex items-center gap-1.5">
                  <ThemeToggle />
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    aria-label="Tutup menu"
                    className="w-9 h-9 rounded-full border-2 border-[#0F1B2D] dark:border-[#2A4766] bg-white dark:bg-[#12243A] text-[#0F1B2D] dark:text-[#F3FAF6] flex items-center justify-center hover:bg-[#F2B544] cursor-pointer"
                  >
                    <X className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>

              <nav className="mt-4 space-y-1.5">
                {DRAWER_ITEMS.map((item) => {
                  const Icon = item.icon
                  const isActive = currentPath === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      onClick={() => setIsDrawerOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-display tracking-tight transition ${
                        isActive
                          ? 'bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] shadow-[2px_2px_0_#0F1B2D] font-extrabold'
                          : 'font-bold text-[#0F1B2D] dark:text-[#F3FAF6] border-2 border-transparent hover:border-[#0F1B2D] dark:hover:border-[#2A4766] hover:bg-white dark:hover:bg-[#12243A]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 stroke-[2.3]" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D]">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="pt-4 border-t-2 border-[#0F1B2D]/20 dark:border-[#2A4766] flex items-center justify-between text-xs">
              <span className="text-[#4A5B6B] dark:text-[#9BB4CC] font-mono truncate max-w-[155px]">
                {userEmail || 'Pengguna'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false)
                  onLogout()
                }}
                className="flex items-center gap-1.5 text-[#FF7A70] font-bold font-display hover:underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 stroke-[2.3]" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
