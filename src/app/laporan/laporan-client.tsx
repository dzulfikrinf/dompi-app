'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  BarChart2,
  TrendingDown,
  Download,
  Calendar,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  FileSpreadsheet,
  Plus,
  MessageSquare,
  Flame,
  PiggyBank,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Zap,
  Lightbulb,
  Info,
} from 'lucide-react'
import AppLayout from '@/components/layout/app-layout'
import {
  FinancialAnalysisResult,
  AnalyticsPeriod,
} from '@/lib/services/analytics-service'
import { fetchFinancialAnalysisAction } from './actions'
import {
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type LaporanClientProps = {
  initialAnalysis: FinancialAnalysisResult
  userEmail?: string
}

const PERIOD_OPTIONS: Array<{ value: AnalyticsPeriod; label: string }> = [
  { value: 'this_month', label: 'Bulan Ini' },
  { value: 'last_month', label: 'Bulan Lalu' },
  { value: 'last_30_days', label: '30 Hari Terakhir' },
  { value: 'last_7_days', label: '7 Hari Terakhir' },
  { value: 'all', label: 'Semua Waktu' },
]

const formatRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val)
}

type FinancialHealthLevel = {
  stage: 1 | 2 | 3 | 4 | 0
  tierName: string
  statusBadge: string
  headline: string
  deskripsi: string
  rekomendasiSingkat: string
  accentBg: string
  badgeBg: string
  badgeText: string
}

function getFinancialHealthLevel(
  arusKasBersih: number,
  rasioTabunganPersen: number,
  totalPemasukan: number,
  totalPengeluaran: number
): FinancialHealthLevel {
  if (totalPemasukan === 0 && totalPengeluaran === 0) {
    return {
      stage: 0,
      tierName: 'LEVEL 0 • NETRAL',
      statusBadge: 'BELUM ADA TRANSAKSI',
      headline: 'Belum Ada Mutasi di Periode Ini',
      deskripsi:
        'Catat transaksi pengeluaran atau pemasukanmu untuk mulai melihat analisis skor kesehatan finansial.',
      rekomendasiSingkat:
        'Mulai dengan mencatat pengeluaran harian lewat Jurnal Harian atau Chat Dompi.',
      accentBg: 'bg-[#F3FAF6] dark:bg-[#12243A]',
      badgeBg: 'bg-[#D9F3EA]',
      badgeText: 'text-[#0F1B2D]',
    }
  }

  if (arusKasBersih < 0) {
    return {
      stage: 1,
      tierName: 'LEVEL 1 • KRITIS',
      statusBadge: 'ZONA DEFISIT',
      headline: 'Waduh, Pengeluaran Melebihi Pemasukan!',
      deskripsi: `Arus kasmu defisit ${formatRupiah(Math.abs(arusKasBersih))}. Uang keluar lebih kencang dibanding uang masuk.`,
      rekomendasiSingkat:
        'Segera rem belanja sekunder (hiburan/jajan) dan fokus pada kebutuhan pokok sampai akhir periode.',
      accentBg: 'bg-[#FFE8E6]/60 dark:bg-[#2A1D24]',
      badgeBg: 'bg-[#FF7A70]',
      badgeText: 'text-[#0F1B2D]',
    }
  }

  if (rasioTabunganPersen < 10) {
    return {
      stage: 2,
      tierName: 'LEVEL 2 • WASPADA',
      statusBadge: 'HATI-HATI: GAJI NUMPANG LEWAT',
      headline: 'Zona Waspada: Tabungan Masih Sangat Tipis!',
      deskripsi: `Arus kas masih surplus, tapi tabungan yang tersimpan hanya ${rasioTabunganPersen}%. Pengeluaran mendadak bisa membuatmu defisit.`,
      rekomendasiSingkat:
        'Cek pos belanja harian dan upayakan menyisihkan minimal 10-15% langsung saat ada uang masuk.',
      accentBg: 'bg-[#FBF1D7]/70 dark:bg-[#292316]',
      badgeBg: 'bg-[#F2B544]',
      badgeText: 'text-[#0F1B2D]',
    }
  }

  if (rasioTabunganPersen < 30) {
    return {
      stage: 3,
      tierName: 'LEVEL 3 • STABIL',
      statusBadge: 'AMAN TERKENDALI',
      headline: 'Kondisi Keuangan Aman & Terkendali!',
      deskripsi: `Keren! Kamu berhasil menyisihkan ${rasioTabunganPersen}% dari total pemasukan periode ini ke tabungan.`,
      rekomendasiSingkat:
        'Pertahankan disiplin ini dan coba alokasikan sebagian simpanan ke dompet dana darurat.',
      accentBg: 'bg-[#D9F3EA]/65 dark:bg-[#122D28]',
      badgeBg: 'bg-[#F2B544]',
      badgeText: 'text-[#0F1B2D]',
    }
  }

  return {
    stage: 4,
    tierName: 'LEVEL 4 • PRIMA',
    statusBadge: 'SANGAT SEHAT',
    headline: 'Luar Biasa, Keuanganmu Sangat Sehat & Prima!',
    deskripsi: `Juara! Rasio tabunganmu mencapai ${rasioTabunganPersen}%. Pengeluaran sangat terkontrol dan arus kas surplus ${formatRupiah(arusKasBersih)}.`,
    rekomendasiSingkat:
      'Manajemen uangmu luar biasa! Dana tabungan siap dialokasikan untuk target impian jangka panjang.',
    accentBg: 'bg-[#D9F3EA]/80 dark:bg-[#122D28]',
    badgeBg: 'bg-[#34D3A5]',
    badgeText: 'text-[#0F1B2D]',
  }
}

export default function LaporanClient({
  initialAnalysis,
  userEmail,
}: LaporanClientProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<AnalyticsPeriod>('this_month')
  const [analysis, setAnalysis] = useState<FinancialAnalysisResult>(initialAnalysis)
  const [isPending, startTransition] = useTransition()

  const handlePeriodChange = (period: AnalyticsPeriod) => {
    if (period === selectedPeriod) return
    setSelectedPeriod(period)

    startTransition(async () => {
      const res = await fetchFinancialAnalysisAction(period)
      if (res.success && res.data) {
        setAnalysis(res.data)
      }
    })
  }

  const handleExportCsv = () => {
    if (!analysis.daftarTransaksi || analysis.daftarTransaksi.length === 0) {
      alert('Tidak ada transaksi pada periode ini untuk diekspor.')
      return
    }

    const headers = ['ID', 'Tanggal', 'Tipe', 'Kategori', 'Deskripsi', 'Dompet', 'Nominal (Rp)']
    const rows = analysis.daftarTransaksi.map((t) => [
      t.id,
      `"${t.tanggal}"`,
      `"${t.tipe}"`,
      `"${(t.kategori || '').replace(/"/g, '""')}"`,
      `"${(t.deskripsi || '').replace(/"/g, '""')}"`,
      `"${(t.dompet || '').replace(/"/g, '""')}"`,
      t.nominal,
    ])

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    const cleanPeriodName = analysis.periodeLabel.replace(/[\s\/]/g, '-')
    link.setAttribute('download', `Laporan-Keuangan-Dompi-${cleanPeriodName}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const isSurplus = analysis.arusKasBersih >= 0
  const savingsRate = analysis.rasioTabunganPersen
  const chartData = analysis.trenHarian || []
  const healthLevel = getFinancialHealthLevel(
    analysis.arusKasBersih,
    analysis.rasioTabunganPersen,
    analysis.totalPemasukan,
    analysis.totalPengeluaran
  )

  return (
    <AppLayout currentPath="/laporan" userEmail={userEmail}>
      <div className="max-w-5xl mx-auto space-y-6 text-[#0F1B2D] dark:text-[#F3FAF6] pb-16">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-[#0F1B2D] dark:border-[#2A4766]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#34D3A5] text-[#0F1B2D] flex items-center justify-center border-2 border-[#0F1B2D] shadow-brutal shrink-0">
              <BarChart2 className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
                Laporan Bulanan
              </h1>
              <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5 font-medium">
                Analisis arus kas, pos pengeluaran terbesar, dan ekspor pembukuan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={isPending || !analysis.daftarTransaksi?.length}
            className="dompi-btn inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-[#F2B544] hover:bg-[#e5a835] text-[#0F1B2D] font-display font-extrabold cursor-pointer text-xs sm:text-sm disabled:opacity-40"
            title="Unduh pembukuan format CSV / Excel"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>Unduh CSV</span>
          </button>
        </div>

        {/* Period Selector Bar */}
        <div className="flex items-center justify-between flex-wrap gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto p-1 rounded-full bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] max-w-full">
            {PERIOD_OPTIONS.map((opt) => {
              const active = selectedPeriod === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handlePeriodChange(opt.value)}
                  disabled={isPending}
                  className={`px-3.5 sm:px-4 py-1.5 text-xs font-display font-bold rounded-full transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] shadow-brutal-sm'
                      : 'text-[#4A5B6B] dark:text-[#9BB4CC] hover:text-[#0F1B2D] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-display font-bold text-[#4A5B6B] dark:text-[#9BB4CC]">
            {isPending ? (
              <span className="flex items-center gap-1.5 text-[#0F1B2D] dark:text-[#F3FAF6]">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Memperbarui data…</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  Periode: <strong className="text-[#0F1B2D] dark:text-white">{analysis.periodeLabel}</strong>
                </span>
              </span>
            )}
          </div>
        </div>

        {/* 4 Highlight Metric KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="dompi-card p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-display uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC]">
                Arus Kas Bersih
              </span>
              <span
                className={`text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full border border-[#0F1B2D] uppercase ${
                  isSurplus ? 'bg-[#34D3A5] text-[#0F1B2D]' : 'bg-[#FF7A70] text-[#0F1B2D]'
                }`}
              >
                {isSurplus ? 'Surplus' : 'Defisit'}
              </span>
            </div>
            <div>
              <div
                className={`text-2xl font-extrabold font-display tracking-tight tabular-nums ${
                  isSurplus ? 'text-[#0E7C66] dark:text-[#34D3A5]' : 'text-[#FF7A70]'
                }`}
              >
                {isSurplus ? '+' : ''}
                {formatRupiah(analysis.arusKasBersih)}
              </div>
              <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
                Masuk {formatRupiah(analysis.totalPemasukan)} • Keluar {formatRupiah(analysis.totalPengeluaran)}
              </p>
            </div>
          </div>

          <div className="dompi-card p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-display uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC]">
                Rasio Tabungan
              </span>
              <div className="w-6 h-6 rounded-lg bg-[#F2B544] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
                <PiggyBank className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold font-display tracking-tight tabular-nums">
                {savingsRate}%
              </div>
              <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
                {savingsRate >= 20
                  ? 'Kondisi sehat! Lebih dari 20% tersimpan.'
                  : savingsRate >= 0
                  ? 'Arus kas positif, bisa ditingkatkan lagi.'
                  : 'Pengeluaran melebihi pemasukan bulan ini.'}
              </p>
            </div>
          </div>

          <div className="dompi-card p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-display uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC]">
                Ritme Harian
              </span>
              <div className="w-6 h-6 rounded-lg bg-[#D9F3EA] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
                <Flame className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold font-display tracking-tight tabular-nums">
                {formatRupiah(analysis.rataRataPengeluaranHarian)}
              </div>
              <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
                Rata-rata keluar per hari ({analysis.jumlahHariDalamPeriode} hari)
              </p>
            </div>
          </div>

          <div className="dompi-card p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-display uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC]">
                Tren vs Bulan Lalu
              </span>
              {analysis.perbandinganBulanSebelumnya ? (
                analysis.perbandinganBulanSebelumnya.trenPengeluaran === 'turun' ? (
                  <span className="text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full bg-[#34D3A5] text-[#0F1B2D] border border-[#0F1B2D]">
                    Lebih Hemat
                  </span>
                ) : analysis.perbandinganBulanSebelumnya.trenPengeluaran === 'naik' ? (
                  <span className="text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full bg-[#FFE8E6] text-[#0F1B2D] border border-[#0F1B2D]">
                    Meningkat
                  </span>
                ) : (
                  <span className="text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full bg-[#D9F3EA] text-[#0F1B2D] border border-[#0F1B2D]">
                    Stabil
                  </span>
                )
              ) : (
                <span className="text-[10px] font-display font-bold text-[#4A5B6B]">
                  Data Baru
                </span>
              )}
            </div>
            <div>
              <div className="text-2xl font-extrabold font-display tracking-tight tabular-nums flex items-center gap-1">
                {analysis.perbandinganBulanSebelumnya ? (
                  <>
                    {analysis.perbandinganBulanSebelumnya.trenPengeluaran === 'turun' ? (
                      <ArrowDownRight className="w-6 h-6 text-[#0E7C66] dark:text-[#34D3A5] stroke-[3]" />
                    ) : (
                      <ArrowUpRight className="w-6 h-6 text-[#FF7A70] stroke-[3]" />
                    )}
                    <span>
                      {analysis.perbandinganBulanSebelumnya.deltaPengeluaranPersen > 0 ? '+' : ''}
                      {analysis.perbandinganBulanSebelumnya.deltaPengeluaranPersen}%
                    </span>
                  </>
                ) : (
                  <span className="text-lg text-[#4A5B6B] font-bold">100% Terpantau</span>
                )}
              </div>
              <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
                {analysis.perbandinganBulanSebelumnya
                  ? `Dibandingkan ${analysis.perbandinganBulanSebelumnya.periodeSebelumnyaLabel}`
                  : 'Belanja tercatat rapi secara real-time'}
              </p>
            </div>
          </div>
        </div>

        {/* Status Level & Kesehatan Keuangan Card */}
        <div className={`border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[24px] p-5 sm:p-7 shadow-brutal space-y-5 transition-all ${healthLevel.accentBg}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-dashed border-[#19A98A]/50">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className={`w-12 h-12 rounded-2xl border-2 border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D] shadow-brutal-sm shrink-0 ${healthLevel.badgeBg}`}>
                {healthLevel.stage === 4 && <Zap className="w-6 h-6 stroke-[2.5]" />}
                {healthLevel.stage === 3 && <ShieldCheck className="w-6 h-6 stroke-[2.5]" />}
                {healthLevel.stage === 2 && <AlertTriangle className="w-6 h-6 stroke-[2.5]" />}
                {healthLevel.stage === 1 && <AlertOctagon className="w-6 h-6 stroke-[2.5]" />}
                {healthLevel.stage === 0 && <Info className="w-6 h-6 stroke-[2.5]" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold font-display uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC]">
                    {healthLevel.tierName}
                  </span>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#0F1B2D] dark:bg-[#34D3A5]" />
                  <span className="text-[11px] font-bold font-display text-[#4A5B6B] dark:text-[#9BB4CC]">
                    Periode {analysis.periodeLabel}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold font-display tracking-tight mt-0.5">
                  {healthLevel.headline}
                </h2>
              </div>
            </div>

            <div className="self-start sm:self-auto shrink-0">
              <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#0F1B2D] font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide shadow-brutal-sm ${healthLevel.badgeBg} ${healthLevel.badgeText}`}>
                {healthLevel.statusBadge}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="md:col-span-2 space-y-2.5">
              <p className="text-xs sm:text-sm font-medium text-[#0F1B2D]/85 dark:text-[#D9F3EA] leading-relaxed">
                {healthLevel.deskripsi}
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-xs font-medium shadow-brutal-sm">
                <Lightbulb className="w-4 h-4 text-[#F2B544] shrink-0" />
                <span>
                  <strong className="font-bold font-display">Saran Dompi:</strong>{' '}
                  {healthLevel.rekomendasiSingkat}
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-2xl p-3.5 shadow-brutal-sm flex items-center justify-around text-center">
              <div>
                <p className="text-[10px] font-display font-bold uppercase text-[#4A5B6B] dark:text-[#9BB4CC]">
                  Arus Kas
                </p>
                <p
                  className={`text-sm sm:text-base font-extrabold font-display mt-0.5 ${
                    analysis.arusKasBersih >= 0
                      ? 'text-[#0E7C66] dark:text-[#34D3A5]'
                      : 'text-[#FF7A70]'
                  }`}
                >
                  {analysis.arusKasBersih >= 0 ? '+' : ''}
                  {formatRupiah(analysis.arusKasBersih)}
                </p>
              </div>
              <div className="w-px h-8 bg-[#0F1B2D]/15 dark:bg-[#2A4766]" />
              <div>
                <p className="text-[10px] font-display font-bold uppercase text-[#4A5B6B] dark:text-[#9BB4CC]">
                  Rasio Tabungan
                </p>
                <p className="text-sm sm:text-base font-extrabold font-display mt-0.5">
                  {analysis.rasioTabunganPersen}%
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-[11px] font-display font-bold text-[#4A5B6B] dark:text-[#9BB4CC] mb-1.5 px-0.5">
              <span>INDIKATOR LEVEL KEUANGAN</span>
              <span>
                {healthLevel.stage === 0 ? 'BELUM AKTIF' : `LEVEL ${healthLevel.stage} DARI 4`}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { stage: 1, label: '1. Defisit', bg: 'bg-[#FF7A70] text-[#0F1B2D]' },
                { stage: 2, label: '2. Waspada', bg: 'bg-[#F2B544] text-[#0F1B2D]' },
                { stage: 3, label: '3. Stabil', bg: 'bg-[#D9F3EA] text-[#0F1B2D]' },
                { stage: 4, label: '4. Prima', bg: 'bg-[#34D3A5] text-[#0F1B2D]' },
              ].map((lvl) => (
                <div
                  key={lvl.stage}
                  className={`p-2.5 rounded-xl border-2 border-[#0F1B2D] transition-all flex items-center justify-between ${
                    healthLevel.stage === lvl.stage
                      ? `${lvl.bg} shadow-brutal-sm`
                      : 'bg-white/65 dark:bg-[#0B1522]/50 text-[#4A5B6B] dark:text-[#9BB4CC] border-dashed'
                  }`}
                >
                  <span className="font-display font-extrabold text-xs">{lvl.label}</span>
                  {healthLevel.stage === lvl.stage && (
                    <span className="text-[9px] bg-[#16324F] text-[#F3FAF6] px-1.5 py-0.5 rounded font-extrabold font-display">
                      POSISI KAMU
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tren Arus Kas Harian */}
        <div className="dompi-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-dashed border-[#19A98A]/50">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold font-display tracking-tight">
                Grafik Ritme Uang Masuk &amp; Keluar
              </h2>
              <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5">
                Fluktuasi harian selama periode {analysis.periodeLabel}.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-display font-bold">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D9F3EA] text-[#0F1B2D] border border-[#0F1B2D]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#19A98A]" />
                <span>Pemasukan</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFE8E6] text-[#0F1B2D] border border-[#0F1B2D]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF7A70]" />
                <span>Pengeluaran</span>
              </span>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full pt-2">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="laporanIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34D3A5" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#34D3A5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="laporanExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF7A70" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#FF7A70" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#4A5B6B',
                      fontSize: 11,
                      fontFamily: 'var(--font-bricolage)',
                    }}
                    dy={10}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const inc = Number(payload[0]?.value || 0)
                        const exp = Number(payload[1]?.value || 0)
                        return (
                          <div className="bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] p-3 rounded-xl shadow-brutal-sm text-xs font-display">
                            <p className="font-extrabold border-b border-dashed border-[#19A98A]/50 pb-1 mb-1.5">
                              Tanggal {label}
                            </p>
                            <div className="space-y-1">
                              <p className="text-[#0E7C66] dark:text-[#34D3A5] font-bold">
                                Masuk: {formatRupiah(inc)}
                              </p>
                              <p className="text-[#FF7A70] font-bold">
                                Keluar: {formatRupiah(exp)}
                              </p>
                            </div>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pemasukan"
                    stroke="#0E7C66"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#laporanIncomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pengeluaran"
                    stroke="#FF7A70"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#laporanExpenseGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#4A5B6B]">
                <FileSpreadsheet className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-xs font-display font-bold">
                  Belum ada grafik transaksi pada periode ini.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 2-Column Section: Pos Terbesar & 5 Pengeluaran Terbesar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 dompi-card p-5 sm:p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#19A98A]/50">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] flex items-center justify-center font-display font-extrabold text-xs">
                    %
                  </div>
                  <h2 className="text-base font-extrabold font-display tracking-tight">
                    Pos Terbesar
                  </h2>
                </div>
                <span className="text-[10px] font-display font-extrabold px-2.5 py-0.5 rounded-full bg-[#D9F3EA] text-[#0F1B2D] border border-[#0F1B2D]">
                  Audit 80/20
                </span>
              </div>

              {analysis.kategoriPengeluaran.length > 0 ? (
                <div className="space-y-3.5">
                  {analysis.kategoriPengeluaran.slice(0, 5).map((kat, idx) => (
                    <div key={kat.kategori} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-display font-bold">
                        <span className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-md bg-[#16324F] text-[#F3FAF6] text-[10px] flex items-center justify-center font-extrabold">
                            {idx + 1}
                          </span>
                          <span>{kat.kategori}</span>
                          <span className="text-[#4A5B6B] dark:text-[#9BB4CC] text-[11px] font-normal">
                            ({kat.jumlahTransaksi}x)
                          </span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums font-extrabold">
                            {formatRupiah(kat.nominal)}
                          </span>
                          <span className="text-[#4A5B6B] dark:text-[#9BB4CC] font-extrabold w-10 text-right">
                            {kat.persentase}%
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-3.5 rounded-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] overflow-hidden">
                        <div
                          className={`h-full border-r-2 border-[#0F1B2D] transition-all duration-500 ${
                            idx === 0
                              ? 'bg-[#F2B544]'
                              : idx === 1
                              ? 'bg-[#34D3A5]'
                              : idx === 2
                              ? 'bg-[#C4B5FD]'
                              : 'bg-[#FF7A70]'
                          }`}
                          style={{
                            width: `${Math.min(100, Math.max(6, kat.persentase))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#4A5B6B] py-6 text-center font-display font-bold">
                  Belum ada catatan pengeluaran pada periode ini.
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F2B544]/20 dark:bg-[#16324F] border-2 border-[#0F1B2D] text-xs font-medium">
              <strong>Tips Dompi:</strong> Menghemat 15–20% pada{' '}
              <strong>3 pos teratas di atas</strong> memberi dampak tabungan paling terasa dibanding memangkas pos kecil lainnya.
            </div>
          </div>

          <div className="lg:col-span-6 dompi-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#19A98A]/50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FFE8E6] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
                  <TrendingDown className="w-4 h-4 stroke-[2.5]" />
                </div>
                <h2 className="text-base font-extrabold font-display tracking-tight">
                  5 Pengeluaran Terbesar
                </h2>
              </div>
              <Link
                href="/transaksi"
                className="text-xs font-display font-bold text-[#0E7C66] dark:text-[#34D3A5] hover:underline"
              >
                Lihat Semua →
              </Link>
            </div>

            {analysis.transaksiTerbesar.length > 0 ? (
              <div className="space-y-2.5">
                {analysis.transaksiTerbesar.map((trx, i) => (
                  <div
                    key={trx.id || i}
                    className="p-3 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-extrabold font-display truncate">{trx.deskripsi}</p>
                      <div className="flex items-center gap-1.5 text-[#4A5B6B] dark:text-[#9BB4CC] text-[11px] mt-0.5 font-medium">
                        <span className="px-1.5 py-0.5 bg-white dark:bg-[#12243A] rounded border border-[#0F1B2D]/30 text-[10px]">
                          {trx.kategori}
                        </span>
                        <span>•</span>
                        <span>{trx.dompet}</span>
                        <span>•</span>
                        <span>{trx.tanggal}</span>
                      </div>
                    </div>
                    <span className="font-extrabold font-display tabular-nums text-[#0F1B2D] dark:text-[#FF7A70] text-sm whitespace-nowrap shrink-0">
                      -{formatRupiah(trx.nominal)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#4A5B6B] py-8 text-center font-display font-bold">
                Belum ada transaksi pengeluaran.
              </p>
            )}
          </div>
        </div>

        {/* Sebaran Saldo di Seluruh Dompet */}
        <div className="dompi-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#19A98A]/50">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#34D3A5] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
                <Wallet className="w-4 h-4 stroke-[2.5]" />
              </div>
              <div>
                <h2 className="text-base font-extrabold font-display tracking-tight">
                  Sebaran Saldo Dompet &amp; Bank
                </h2>
                <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC]">
                  Total kekayaan aktif:{' '}
                  <strong>{formatRupiah(analysis.ringkasanDompet.totalSaldoTerkini)}</strong>
                </p>
              </div>
            </div>
            <Link
              href="/dompet"
              className="text-xs font-display font-bold text-[#0E7C66] dark:text-[#34D3A5] hover:underline"
            >
              Kelola Dompet →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {analysis.ringkasanDompet.rincian.map((w) => (
              <div
                key={w.nama}
                className="p-3.5 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold font-display text-xs truncate">{w.nama}</span>
                  <span className="text-[10px] font-extrabold font-display bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] px-1.5 py-0.5 rounded-full">
                    {w.persentaseDariTotal}%
                  </span>
                </div>
                <div className="text-base font-extrabold font-display tabular-nums">
                  {formatRupiah(w.saldo)}
                </div>
                <div className="text-[10px] text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
                  {w.tipe}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Action Banner */}
        <div className="p-5 rounded-[24px] bg-[#16324F] text-[#F3FAF6] border-2 border-[#0F1B2D] shadow-[5px_5px_0_#0F1B2D] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-0.5 text-center sm:text-left">
            <h3 className="font-extrabold font-display text-sm sm:text-base">
              Ingin Menambah Catatan atau Konsultasi Pengeluaran?
            </h3>
            <p className="text-xs text-[#D9F3EA]/80 font-medium">
              Kamu bisa mencatat pengeluaran langsung atau bertanya ke asisten cerdas Dompi.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/chat"
              className="dompi-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0F1B2D] font-display font-extrabold text-xs"
            >
              <MessageSquare className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Tanya Dompi AI</span>
            </Link>
            <Link
              href="/transaksi?action=create"
              className="dompi-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#34D3A5] text-[#0F1B2D] font-display font-extrabold text-xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Catat Transaksi</span>
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
