'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import AppLayout from '@/components/layout/app-layout'
import {
  Search,
  Sparkles,
  Copy,
  Check,
  Send,
  Wallet,
  Lightbulb,
  ExternalLink,
  MessageSquare,
  HelpCircle,
  Coins,
  Calendar,
  ArrowRight,
  Zap,
  Repeat,
  ShieldAlert,
  BarChart2,
} from 'lucide-react'

type CategoryKey = 'all' | 'transaksi' | 'dompet' | 'analisis' | 'koreksi'

type CommandItem = {
  id: string
  category: 'transaksi' | 'dompet' | 'analisis' | 'koreksi'
  categoryLabel: string
  title: string
  prompt: string
  explanation: string
  badge: string
}

const HOW_TO_STEPS = [
  {
    step: '01',
    title: 'Atur Saldo Riil Dompet',
    category: 'DOMPET',
    badgeColor: 'bg-[#F2B544]',
    description:
      'Buka menu Dompet dan sesuaikan saldo awal dompet Cash dan Rekening Utama agar persis sama dengan uang fisik dan saldo m-Banking Anda saat ini.',
    actionLabel: 'Atur Dompet Sekarang',
    actionHref: '/dompet',
    icon: Wallet,
  },
  {
    step: '02',
    title: 'Hubungkan ke Telegram',
    category: 'INTEGRASI',
    badgeColor: 'bg-[#D9F3EA]',
    description:
      'Buka menu Pengaturan, klik "Hubungkan ke Telegram", lalu tekan tombol START di @dompi25_bot. Anda bisa langsung mencatat via chat HP tanpa repot buka web.',
    actionLabel: 'Buka Pengaturan',
    actionHref: '/pengaturan',
    icon: Send,
  },
  {
    step: '03',
    title: 'Catat Transaksi Sekaligus',
    category: 'CHAT CATAT',
    badgeColor: 'bg-[#34D3A5]',
    description:
      'Tinggalkan form kaku! Cukup ketik santai: "Makan siang 25rb Cash dan bensin 35rb Rekening". Dompi otomatis mengelompokkan kategori dan memotong saldo.',
    actionLabel: 'Coba di Chat',
    actionHref: '/chat?q=Makan%20siang%2025rb%20Cash%20dan%20beli%20bensin%2035rb%20Rekening',
    icon: Zap,
  },
  {
    step: '04',
    title: 'Transfer Saldo / Tarik Tunai',
    category: 'TRANSFER',
    badgeColor: 'bg-[#C4B5FD]',
    description:
      'Saat ambil uang di ATM atau pindah saldo antar-rekening, cukup ketik: "Pindahin 200rb dari Rekening Utama ke Cash". Saldo kedua dompet otomatis seimbang.',
    actionLabel: 'Coba Perintah Transfer',
    actionHref: '/chat?q=Pindahin%20200rb%20dari%20Rekening%20Utama%20ke%20Cash',
    icon: Repeat,
  },
  {
    step: '05',
    title: 'Koreksi & Batalkan Catatan',
    category: 'KOREKSI',
    badgeColor: 'bg-[#FFE8E6]',
    description:
      'Uang fisik selisih karena lupa dicatat? Ketik: "Koreksi saldo Cash asliku jadi 75.000". Salah catat? Cukup ketik: "Hapus transaksi bakso tadi".',
    actionLabel: 'Coba Koreksi Saldo',
    actionHref: '/chat?q=Koreksi%20saldo%20Cash%20asliku%20sekarang%20jadi%2075.000',
    icon: ShieldAlert,
  },
  {
    step: '06',
    title: 'Audit Otonom Pareto 80/20',
    category: 'ANALISIS AI',
    badgeColor: 'bg-[#34D3A5]',
    description:
      'Kapan pun Anda ingin mengevaluasi arus kas, ketik: "Analisis keuanganku bulan ini, aku boncos di pos apa aja?". Dompi langsung membeberkan pos paling boros.',
    actionLabel: 'Minta Analisis AI',
    actionHref: '/chat?q=Analisis%20keuanganku%20bulan%20ini,%20aku%20boncos%20di%20pos%20apa%20aja%3F',
    icon: BarChart2,
  },
]

const COMMANDS: CommandItem[] = [
  {
    id: 'trx-1',
    category: 'transaksi',
    categoryLabel: 'Pencatatan Transaksi',
    title: 'Multi-Transaksi Sekaligus (Pengeluaran Jamak)',
    prompt: 'Tadi makan siang soto 25rb Cash dan beli bensin 35rb Rekening Utama',
    explanation:
      'Dompi akan membedah kalimat ini menjadi 2 catatan pengeluaran berbeda, mengelompokkan kategori secara otomatis, dan memotong saldo dari masing-masing dompet yang disebutkan.',
    badge: 'Multi-Transaksi',
  },
  {
    id: 'trx-2',
    category: 'transaksi',
    categoryLabel: 'Pencatatan Transaksi',
    title: 'Pemasukan / Gaji Masuk',
    prompt: 'Gajian masuk 8.500.000 ke Rekening Utama dari kantor',
    explanation:
      'Mencatat transaksi bertipe pemasukan, otomatis memasukkan kategori Gaji/Pendapatan, dan menambahkan saldo pada dompet Rekening Utama.',
    badge: 'Pemasukan',
  },
  {
    id: 'trx-3',
    category: 'transaksi',
    categoryLabel: 'Pencatatan Transaksi',
    title: 'Pengeluaran Rutin & Tagihan',
    prompt: 'Kemarin bayar tagihan wifi 350k dan beli pulsa 50k pakai Rekening Utama',
    explanation:
      'Dompi mengenali kata "kemarin" dan otomatis menyetel tanggal transaksi ke 1 hari sebelum hari ini.',
    badge: 'Tanggal Alami',
  },
  {
    id: 'trx-4',
    category: 'transaksi',
    categoryLabel: 'Pencatatan Transaksi',
    title: 'Pengeluaran Harian Santai',
    prompt: 'Beli kopi susu 18rb dan parkir 2rb Cash',
    explanation:
      'Mencatat 2 pengeluaran harian sekaligus pada dompet Cash secara otomatis tanpa perlu klik tombol formulir berkali-kali.',
    badge: 'Pengeluaran',
  },
  {
    id: 'wallet-1',
    category: 'dompet',
    categoryLabel: 'Kelola Dompet & Saldo',
    title: 'Cek Total & Rincian Saldo',
    prompt: 'Saldo di semua dompetku sekarang ada berapa aja?',
    explanation:
      'Dompi menghitung seluruh mutasi aktif dan menyajikan ringkasan saldo riil untuk setiap dompet (Cash, Rekening, dll) serta total kekayaan bersihmu.',
    badge: 'Cek Saldo',
  },
  {
    id: 'wallet-2',
    category: 'dompet',
    categoryLabel: 'Kelola Dompet & Saldo',
    title: 'Transfer Saldo Antar-Dompet / Tarik Tunai',
    prompt: 'Pindahin 200rb dari Rekening Utama ke Cash',
    explanation:
      'Melakukan mutasi internal: membuat pengeluaran transfer di Rekening Utama dan pemasukan transfer di Cash sehingga total kekayaanmu tetap seimbang.',
    badge: 'Transfer Saldo',
  },
  {
    id: 'wallet-3',
    category: 'dompet',
    categoryLabel: 'Kelola Dompet & Saldo',
    title: 'Koreksi Saldo Opname (Penyesuaian Fisik)',
    prompt: 'Koreksi saldo Cash asliku sekarang jadi 75.000',
    explanation:
      'Jika uang di dompet fisikmu selisih, Dompi otomatis menghitung selisihnya dan membuat entri rekonsiliasi agar saldo sistem persis sama dengan uang fisikmu.',
    badge: 'Koreksi Saldo',
  },
  {
    id: 'analytics-1',
    category: 'analisis',
    categoryLabel: 'Analisis & Evaluasi',
    title: 'Analisis Pos Boros & Evaluasi 80/20',
    prompt: 'Analisis keuanganku bulan ini, aku boncos di pos apa aja?',
    explanation:
      'Menganalisis pengeluaran dengan hukum Pareto 80/20 untuk mendeteksi 20% pos belanja yang menghabiskan 80% uangmu, rasio tabungan, dan saran perbaikan.',
    badge: 'Analisis Pareto',
  },
  {
    id: 'analytics-2',
    category: 'analisis',
    categoryLabel: 'Analisis & Evaluasi',
    title: 'Kalkulasi Arus Kas & Burn Rate Harian',
    prompt: 'Hitung arus kas bersih dan rata-rata pengeluaran harianku bulan ini',
    explanation:
      'Menyajikan total pemasukan vs pengeluaran, surplus/defisit bersih, serta estimasi rata-rata pengeluaran per hari.',
    badge: 'Cash Flow',
  },
  {
    id: 'analytics-3',
    category: 'analisis',
    categoryLabel: 'Analisis & Evaluasi',
    title: 'Konsultasi & Tips Keuangan Pribadi',
    prompt: 'Gimana tips mengatur budget keuangan pribadi kalau gajiku 5 juta?',
    explanation:
      'Dompi bertindak sebagai perencana keuangan bersahabat yang memberikan formula alokasi budget (seperti 50/30/20) yang realistis.',
    badge: 'Tips Finansial',
  },
  {
    id: 'fix-1',
    category: 'koreksi',
    categoryLabel: 'Koreksi & Pembatalan',
    title: 'Hapus Transaksi Terakhir',
    prompt: 'Hapus transaksi makan siang yang barusan dicatat dong',
    explanation:
      'Dompi mencari transaksi paling terakhir yang sesuai dengan deskripsi tersebut dan melakukan soft-delete agar tidak lagi memotong saldo.',
    badge: 'Hapus Transaksi',
  },
  {
    id: 'fix-2',
    category: 'koreksi',
    categoryLabel: 'Koreksi & Pembatalan',
    title: 'Ubah Nominal Transaksi',
    prompt: 'Ubah nominal transaksi bensin tadi jadi 40.000 ya',
    explanation:
      'Dompi memperbarui nominal transaksi yang dimaksud dan otomatis menyesuaikan kembali saldo dompet terkait.',
    badge: 'Ubah Data',
  },
]

export default function PanduanClient({ userEmail }: { userEmail?: string }) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = (id: string, text: string) => {
    try {
      navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      // Ignore copy error
    }
  }

  const filteredCommands = useMemo(() => {
    return COMMANDS.filter((item) => {
      const matchCategory =
        selectedCategory === 'all' || item.category === selectedCategory
      const query = searchQuery.toLowerCase().trim()
      const matchSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.prompt.toLowerCase().includes(query) ||
        item.explanation.toLowerCase().includes(query) ||
        item.badge.toLowerCase().includes(query)
      return matchCategory && matchSearch
    })
  }, [selectedCategory, searchQuery])

  return (
    <AppLayout currentPath="/panduan" userEmail={userEmail}>
      <div className="max-w-5xl mx-auto space-y-8 text-[#0F1B2D] dark:text-[#F3FAF6] pb-16">
        {/* Header Hero Banner */}
        <div className="relative overflow-hidden rounded-[28px] border-2 border-[#0F1B2D] bg-[#16324F] text-[#F3FAF6] p-6 sm:p-10 shadow-[6px_6px_0_#0F1B2D]">
          <div className="relative z-10 space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-display font-extrabold uppercase tracking-wider bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D]">
              <Sparkles className="w-4 h-4 stroke-[2.5]" />
              <span>PANDUAN &amp; PUSAT PERINTAH CEPAT</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight leading-[1.08]">
              Cara Berinteraksi dengan Dompi.
            </h1>

            <p className="text-xs sm:text-base text-[#D9F3EA]/90 font-medium leading-relaxed">
              Dompi mengerti bahasa Indonesia sehari-hari. Tidak perlu menghafal format kaku — cukup chat santai seperti mengobrol dengan teman di <strong className="font-extrabold underline">Web Chat Dompi</strong> maupun <strong className="font-extrabold underline">Telegram @dompi25_bot</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/chat"
                className="dompi-btn inline-flex items-center gap-2 py-3 px-5 rounded-full bg-[#34D3A5] text-[#0F1B2D] hover:bg-[#19A98A] text-xs sm:text-sm font-display font-extrabold"
              >
                <MessageSquare className="w-4 h-4 stroke-[2.5]" />
                <span>Buka Chat Dompi</span>
              </Link>
              <Link
                href="/pengaturan"
                className="dompi-btn inline-flex items-center gap-2 py-3 px-5 rounded-full bg-white text-[#0F1B2D] hover:bg-[#D9F3EA] text-xs sm:text-sm font-display font-extrabold"
              >
                <Send className="w-4 h-4 stroke-[2.5]" />
                <span>Hubungkan Bot Telegram</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 6 Step Cards */}
        <section className="dompi-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-[#19A98A]/50 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-display font-extrabold uppercase tracking-wider bg-[#D9F3EA] text-[#0F1B2D] border border-[#0F1B2D] mb-1.5">
                <span>PANDUAN PEMULA</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight">
                Cara Memakai Dompi dari A sampai Z
              </h2>
            </div>
            <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] max-w-sm font-medium">
              Ikuti 6 langkah praktis ini untuk mengubah kebiasaan catat uang jadi serba otomatis dan tanpa drama.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {HOW_TO_STEPS.map((stepItem) => {
              const IconComp = stepItem.icon
              return (
                <div
                  key={stepItem.step}
                  className="bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-2xl p-5 shadow-brutal-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-extrabold font-display text-[#4A5B6B]/60">
                        {stepItem.step}
                      </span>
                      <span
                        className={`text-[10px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-[#0F1B2D] text-[#0F1B2D] ${stepItem.badgeColor}`}
                      >
                        {stepItem.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] flex items-center justify-center shrink-0">
                        <IconComp className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      <h3 className="text-sm font-extrabold font-display leading-snug">
                        {stepItem.title}
                      </h3>
                    </div>

                    <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed font-medium">
                      {stepItem.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-dashed border-[#19A98A]/40">
                    <Link
                      href={stepItem.actionHref}
                      className="inline-flex items-center gap-1 text-xs font-display font-bold text-[#0E7C66] dark:text-[#34D3A5] group hover:underline"
                    >
                      <span>{stepItem.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Cheat Sheet Commands & Search */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-display font-extrabold uppercase tracking-wider bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] mb-1">
                <span>CHEAT SHEET PERINTAH</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight">
                Koleksi Contoh Perintah Siap Pakai
              </h2>
            </div>
            <span className="text-xs font-display font-bold text-[#4A5B6B] dark:text-[#9BB4CC]">
              Total {COMMANDS.length} contoh kalimat
            </span>
          </div>

          <div className="relative">
            <Search className="w-5 h-5 text-[#4A5B6B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari perintah (misal: bensin, transfer, saldo, gajian, boncos, koreksi)..."
              className="w-full pl-12 pr-4 py-3.5 rounded-full bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-xs sm:text-sm placeholder:text-[#4A5B6B] font-medium focus:outline-none focus:ring-2 focus:ring-[#34D3A5] shadow-brutal-sm"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: `Semua Contoh (${COMMANDS.length})` },
              { id: 'transaksi', label: 'Pencatatan Transaksi' },
              { id: 'dompet', label: 'Kelola Dompet & Saldo' },
              { id: 'analisis', label: 'Analisis & Evaluasi' },
              { id: 'koreksi', label: 'Koreksi & Pembatalan' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id as CategoryKey)}
                className={`px-4 py-2 rounded-full text-xs font-display font-extrabold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === tab.id
                    ? 'bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] shadow-brutal-sm'
                    : 'bg-white dark:bg-[#12243A] text-[#4A5B6B] dark:text-[#9BB4CC] border-2 border-[#0F1B2D] dark:border-[#2A4766]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2">
            {filteredCommands.length === 0 ? (
              <div className="dompi-card text-center py-16 space-y-3">
                <HelpCircle className="w-10 h-10 mx-auto text-[#4A5B6B] stroke-[2]" />
                <p className="text-sm font-extrabold font-display">
                  Tidak ada contoh yang cocok dengan pencarianmu.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all')
                    setSearchQuery('')
                  }}
                  className="text-xs font-display font-bold underline cursor-pointer"
                >
                  Reset pencarian
                </button>
              </div>
            ) : (
              filteredCommands.map((item) => {
                const isCopied = copiedId === item.id
                const chatUrl = `/chat?q=${encodeURIComponent(item.prompt)}`

                return (
                  <div key={item.id} className="dompi-card p-5 sm:p-6 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#19A98A]/50 pb-2.5">
                      <span className="text-xs sm:text-sm font-extrabold font-display">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-extrabold font-display px-2.5 py-0.5 rounded-full bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D]">
                        {item.badge}
                      </span>
                    </div>

                    <div className="bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-2xl p-3.5 sm:p-4 flex items-start justify-between gap-3">
                      <p className="text-xs sm:text-sm font-mono font-bold leading-relaxed break-words">
                        &ldquo;{item.prompt}&rdquo;
                      </p>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.prompt)}
                          className="dompi-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white dark:bg-[#12243A] text-xs font-display font-bold cursor-pointer"
                          title="Salin kalimat"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[3] text-[#0E7C66]" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={chatUrl}
                          className="dompi-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#34D3A5] text-[#0F1B2D] text-xs font-display font-extrabold"
                          title="Coba langsung di Chat Dompi"
                        >
                          <span>Coba</span>
                          <ExternalLink className="w-3.5 h-3.5 stroke-[2.8]" />
                        </Link>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 text-xs text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
                      <Sparkles className="w-4 h-4 text-[#19A98A] shrink-0 mt-0.5 stroke-[2.5]" />
                      <p className="leading-relaxed">{item.explanation}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        {/* Tips Pintar */}
        <section className="dompi-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold font-display border-b border-dashed border-[#19A98A]/50 pb-3">
            <div className="w-8 h-8 rounded-lg bg-[#F2B544] border-2 border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
              <Lightbulb className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span>Tips Pintar Berbicara dengan Dompi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
            <div className="p-4 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] space-y-2">
              <div className="flex items-center gap-2 font-display font-extrabold text-sm">
                <Coins className="w-4 h-4 text-[#F2B544] stroke-[2.5]" />
                <span>Format Nominal Fleksibel</span>
              </div>
              <p className="text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed">
                Dompi mengenali singkatan nominal:{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] font-mono font-bold">
                  25rb
                </code>
                ,{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#D9F3EA] text-[#0F1B2D] border border-[#0F1B2D] font-mono font-bold">
                  50k
                </code>
                ,{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#34D3A5] text-[#0F1B2D] border border-[#0F1B2D] font-mono font-bold">
                  1.5jt
                </code>
                , maupun angka lengkap seperti <code>25000</code>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] space-y-2">
              <div className="flex items-center gap-2 font-display font-extrabold text-sm">
                <Calendar className="w-4 h-4 text-[#19A98A] stroke-[2.5]" />
                <span>Pengenalan Waktu Alami</span>
              </div>
              <p className="text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed">
                Sebutkan kata waktu seperti <code>kemarin</code>, <code>tadi pagi</code>, atau{' '}
                <code>hari Senin lalu</code> untuk tanggal transaksi lampau.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] space-y-2">
              <div className="flex items-center gap-2 font-display font-extrabold text-sm">
                <Wallet className="w-4 h-4 text-[#19A98A] stroke-[2.5]" />
                <span>Nama Dompet Otomatis</span>
              </div>
              <p className="text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed">
                Sebutkan nama dompetmu di akhir kalimat (misal: <em>Cash</em>,{' '}
                <em>Rekening Utama</em>, <em>BCA</em>, <em>GoPay</em>). Jika tidak disebutkan, Dompi memakai dompet default.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] space-y-2">
              <div className="flex items-center gap-2 font-display font-extrabold text-sm">
                <Send className="w-4 h-4 text-[#FF7A70] stroke-[2.5]" />
                <span>Bot Telegram 24/7</span>
              </div>
              <p className="text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed">
                Semua kalimat di halaman ini dapat diketik langsung ke bot Telegram{' '}
                <strong className="font-bold underline">@dompi25_bot</strong> tanpa perlu membuka browser.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  )
}
