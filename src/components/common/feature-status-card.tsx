import React from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Clock,
  Sparkles,
  BarChart2,
  PieChart as PieChartIcon,
  Target,
  CheckSquare,
  Wallet,
  Check,
} from 'lucide-react'

const ICON_MAP = {
  chart: BarChart2,
  pie: PieChartIcon,
  target: Target,
  check: CheckSquare,
  wallet: Wallet,
} as const

export type FeatureIconType = keyof typeof ICON_MAP

type FeatureStatusCardProps = {
  title: string
  icon: FeatureIconType
  description: string
  plannedFeatures: string[]
  currentAlternative: string
}

export default function FeatureStatusCard({
  title,
  icon,
  description,
  plannedFeatures,
  currentAlternative,
}: FeatureStatusCardProps) {
  const IconComponent = ICON_MAP[icon] || Sparkles

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-6 px-4 sm:px-6 text-[#0F1B2D] dark:text-[#F3FAF6]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b-2 border-[#0F1B2D] dark:border-[#2A4766]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#D9F3EA] text-[#0F1B2D] flex items-center justify-center border-2 border-[#0F1B2D] shadow-brutal-sm">
            <IconComponent className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight">
                {title}
              </h1>
              <span className="text-[10px] font-display font-extrabold uppercase tracking-wider bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3 stroke-[2.5]" />
                Segera Hadir
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5 font-medium">
              {description}
            </p>
          </div>
        </div>

        <Link
          href="/beranda"
          className="dompi-btn hidden sm:flex items-center gap-1.5 text-xs font-display font-bold py-2 px-3.5 rounded-full bg-white dark:bg-[#12243A]"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Jurnal</span>
        </Link>
      </div>

      {/* Status Notice Box */}
      <div className="dompi-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold font-display border-b border-dashed border-[#19A98A]/50 pb-2.5">
          <Sparkles className="w-4 h-4 text-[#19A98A] stroke-[2.5]" />
          <span>Rencana Pengembangan Fitur Ini:</span>
        </div>
        <ul className="space-y-2.5 text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
          {plannedFeatures.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-[#34D3A5] border border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 bg-[#F2B544]/20 dark:bg-[#16324F] border-2 border-[#0F1B2D] p-4 rounded-2xl">
          <p className="text-xs font-medium leading-relaxed">
            <strong className="font-display font-extrabold block mb-0.5">
              Aksi Alternatif Saat Ini:
            </strong>
            {currentAlternative}
          </p>
        </div>
      </div>

      {/* Action links */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
          href="/transaksi"
          className="dompi-btn bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] font-display font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-full cursor-pointer"
        >
          Buka Riwayat Transaksi
        </Link>
        <Link
          href="/chat"
          className="dompi-btn bg-white dark:bg-[#12243A] font-display font-bold text-xs sm:text-sm py-2.5 px-5 rounded-full cursor-pointer"
        >
          Tanya Asisten Dompi
        </Link>
        <Link
          href="/beranda"
          className="sm:hidden text-xs font-display font-bold text-[#4A5B6B] underline py-2 px-2.5"
        >
          Kembali ke Jurnal
        </Link>
      </div>
    </div>
  )
}
