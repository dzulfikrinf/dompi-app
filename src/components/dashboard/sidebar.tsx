'use client'

import React from 'react'
import Link from 'next/link'
import {
  Home,
  List,
  Wallet,
  PieChart as PieChartIcon,
  Target,
  BarChart2,
  CheckSquare,
  MessageSquare,
  BookOpen,
  Settings,
  LogOut,
} from 'lucide-react'
import { DompiMascot } from '@/components/brand/dompi-mascot'

export type NavItem = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/beranda', label: 'Jurnal Harian', icon: BookOpen },
  { href: '/dompet', label: 'Dompet', icon: Wallet },
  { href: '/laporan', label: 'Laporan', icon: BarChart2 },
  { href: '/chat', label: 'Telegram & AI', icon: MessageSquare, badge: 'PRO' },
  { href: '/transaksi', label: 'Semua Transaksi', icon: List },
  { href: '/pengaturan', label: 'Pengaturan', icon: Settings },
  { href: '/anggaran', label: 'Anggaran', icon: PieChartIcon },
  { href: '/target', label: 'Target Tabungan', icon: Target },
  { href: '/tagihan', label: 'Tagihan Rutin', icon: CheckSquare },
  { href: '/panduan', label: 'Panduan & Tips', icon: Home },
]

const RAIL_ITEMS: NavItem[] = [
  { href: '/beranda', label: 'Jurnal Harian', icon: BookOpen },
  { href: '/dompet', label: 'Dompet', icon: Wallet },
  { href: '/laporan', label: 'Laporan', icon: BarChart2 },
  { href: '/chat', label: 'Telegram & AI', icon: MessageSquare },
  { href: '/transaksi', label: 'Transaksi', icon: List },
  { href: '/pengaturan', label: 'Pengaturan', icon: Settings },
]

type SidebarProps = {
  collapsed?: boolean
  onToggleCollapse?: () => void
  currentPath: string
  userEmail?: string
  onLogout: () => void
  onToneChange?: (isWarm: boolean) => void
}

export default function Sidebar({ currentPath, onLogout }: SidebarProps) {
  return (
    <aside className="hidden lg:flex sticky top-0 left-0 z-40 h-screen pl-4 pr-1 py-5 flex-col items-center justify-center shrink-0 bg-transparent select-none">
      {/* Floating Navy Pill Capsule */}
      <div className="w-[64px] py-3.5 px-2 rounded-[28px] bg-[#16324F] border-2 border-[#0F1B2D] shadow-[4px_4px_0_#0F1B2D] flex flex-col items-center gap-2.5">
        {/* Mascot Brand Logo inside Capsule */}
        <Link
          href="/beranda"
          className="flex items-center justify-center w-10 h-10 rounded-2xl bg-white border-2 border-[#0F1B2D] shadow-[2px_2px_0_#0F1B2D] hover:-translate-y-0.5 transition-transform focus:outline-none"
          title="dompi. — Jurnal Harian"
        >
          <DompiMascot width={26} height={24} />
        </Link>

        <div className="w-7 h-[1.5px] bg-white/15 my-0.5" />

        <nav
          className="flex flex-col items-center gap-2"
          aria-label="Navigasi Utama"
        >
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = currentPath === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                aria-label={item.label}
                className={`rail-btn ${isActive ? 'rail-active' : ''}`}
              >
                <Icon className="w-[17px] h-[17px] stroke-[2.3]" />
                <span className="rail-tooltip">{item.label}</span>
              </Link>
            )
          })}

          <div className="w-7 h-[1.5px] bg-white/15 my-0.5" />

          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar dari akun"
            className="rail-btn text-[#FF7A70] hover:text-[#FF7A70] cursor-pointer"
          >
            <LogOut className="w-[17px] h-[17px] stroke-[2.2]" />
            <span className="rail-tooltip">Keluar</span>
          </button>
        </nav>
      </div>
    </aside>
  )
}
