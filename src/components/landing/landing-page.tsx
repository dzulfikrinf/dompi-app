'use client'

import React, { useRef, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import {
  ChevronDown,
  Check,
  Bot,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  Sparkles,
  ArrowDownLeft,
  ArrowUpRight,
  Send,
  Wallet,
} from 'lucide-react'
import { DompiMascot } from '@/components/brand/dompi-mascot'
import { ThemeToggle } from '@/components/theme-toggle'
import type { PhoneChatItem } from './phone-3d-stage'

const Phone3DStage = dynamic(() => import('./phone-3d-stage'), {
  ssr: false,
  loading: () => (
    <div className="w-full max-w-[348px] mx-auto p-[11px] rounded-[46px] bg-[#16324F] border-[3px] border-[#0F1B2D] shadow-[10px_10px_0_#0F1B2D]">
      <div className="h-[490px] sm:h-[548px] rounded-[34px] border-2 border-[#0F1B2D] bg-white flex flex-col items-center justify-center gap-3">
        <DompiMascot width={44} height={40} />
        <span className="text-xs font-bold text-[#4A5B6B]">Menyiapkan HP 3D Dompi…</span>
      </div>
    </div>
  ),
})

const INITIAL_WALLETS: Record<string, number> = {
  Cash: 465000,
  GoPay: 1280000,
  Rekening: 11420000,
  OVO: 450000,
  Bibit: 1650000,
}

const INITIAL_MESSAGES: PhoneChatItem[] = [
  {
    id: 'init-user',
    sender: 'user',
    text: 'Makan siang bakso 35rb Cash dan bensin 30rb Rekening',
  },
  {
    id: 'init-bot',
    sender: 'bot',
    headline: 'Siap! 2 pengeluaran tercatat.',
    rows: [
      { title: 'Makan siang', wallet: 'Cash', amountText: 'Rp35.000' },
      { title: 'Bensin', wallet: 'Rekening', amountText: 'Rp30.000' },
    ],
    footer: 'Saldo dompi otomatis terpotong.',
  },
]

type ScenarioKey = 'nongkrong' | 'gajian' | 'kos'

const CHAT_SCENARIOS: Record<
  ScenarioKey,
  {
    label: string
    chat: string
    headline: string
    items: Array<{
      title: string
      category: string
      wallet: string
      amount: string
      isIncome?: boolean
    }>
  }
> = {
  nongkrong: {
    label: 'Nongkrong',
    chat: 'Kopi susu 28rb GoPay, parkir 5rb Cash, sama gorengan 12rb Cash',
    headline: '3 pengeluaran langsung dipisah rapi',
    items: [
      { title: 'Kopi susu', category: 'Minuman', wallet: 'GoPay', amount: '-Rp28.000' },
      { title: 'Parkir', category: 'Transport', wallet: 'Cash', amount: '-Rp5.000' },
      { title: 'Gorengan', category: 'Jajan', wallet: 'Cash', amount: '-Rp12.000' },
    ],
  },
  gajian: {
    label: 'Gajian',
    chat: 'Gaji bulanan masuk 8,5jt BCA terus nabung reksadana 1,5jt Bibit',
    headline: 'Pemasukan & tabungan otomatis tercatat',
    items: [
      { title: 'Gaji bulanan', category: 'Gaji', wallet: 'Bank BCA', amount: '+Rp8.500.000', isIncome: true },
      { title: 'Nabung reksadana', category: 'Investasi', wallet: 'Bibit', amount: '-Rp1.500.000' },
    ],
  },
  kos: {
    label: 'Bayar Kos',
    chat: 'Bayar kos 1,6jt BCA, wifi 250rb GoPay, galon 22rb Cash',
    headline: 'Semua tagihan bulanan masuk jurnal',
    items: [
      { title: 'Bayar kos', category: 'Tagihan', wallet: 'Bank BCA', amount: '-Rp1.600.000' },
      { title: 'Wifi bulanan', category: 'Langganan', wallet: 'GoPay', amount: '-Rp250.000' },
      { title: 'Isi ulang galon', category: 'Kebutuhan', wallet: 'Cash', amount: '-Rp22.000' },
    ],
  },
}

const BENTO_WALLETS = [
  { name: 'Bank BCA', tag: 'Rekening Utama', balance: 11420000, share: 77, dot: '#34D3A5' },
  { name: 'Bibit', tag: 'Investasi', balance: 1650000, share: 11, dot: '#F2B544' },
  { name: 'GoPay', tag: 'E-Wallet', balance: 1280000, share: 9, dot: '#19A98A' },
  { name: 'Cash', tag: 'Dompet Tunai', balance: 500000, share: 3, dot: '#FF7A70' },
]

const FAQS = [
  {
    q: 'Apakah Dompi meminta username atau password m-Banking saya?',
    a: 'Sama sekali tidak. Dompi tidak pernah meminta password atau akses login bank apa pun. Kamu hanya perlu mencatat secara santai lewat chat Web atau Telegram.',
  },
  {
    q: 'Bagaimana cara menghubungkan Dompi ke Telegram?',
    a: 'Setelah masuk ke akun Dompi, buka menu Pengaturan, klik "Hubungkan ke Telegram", lalu tekan tombol START di bot @dompi25_bot. Akunmu langsung terhubung otomatis.',
  },
  {
    q: 'Apakah data keuangan saya aman dan terpisah dari pengguna lain?',
    a: 'Sangat aman. Setiap akun memiliki ruang data privat masing-masing dengan isolasi data per pengguna. Tidak ada pengguna lain yang bisa mengakses catatanmu.',
  },
  {
    q: 'Bagaimana jika cara mengetik saya santai atau pakai singkatan sehari-hari?',
    a: 'Bisa banget! Dompi mengerti bahasa santai sehari-hari, singkatan angka (25rb, 50k, 1,5jt), nama dompet (Cash, BCA, GoPay, Bibit), sampai keterangan waktu seperti kemarin atau barusan.',
  },
]

function formatRp(num: number) {
  return 'Rp' + Math.abs(Math.round(num)).toLocaleString('id-ID')
}

function parseChatDemoMessage(raw: string) {
  const text = raw.trim()
  if (!text) return null

  const amtMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/i)
  let amount = 25000
  if (amtMatch) {
    const num = parseFloat(amtMatch[1].replace(',', '.'))
    const unit = (amtMatch[2] || '').toLowerCase()
    if (unit === 'jt' || unit === 'juta') amount = Math.round(num * 1000000)
    else if (unit === 'rb' || unit === 'ribu' || unit === 'k') amount = Math.round(num * 1000)
    else if (num < 1000) amount = Math.round(num * 1000)
    else amount = Math.round(num)
  }

  const lower = text.toLowerCase()
  let wallet = 'Cash'
  if (lower.includes('bca') || lower.includes('rekening')) wallet = 'Rekening'
  else if (lower.includes('gopay')) wallet = 'GoPay'
  else if (lower.includes('ovo')) wallet = 'OVO'
  else if (lower.includes('bibit')) wallet = 'Bibit'

  const isIncome = /(gaji|bonus|freelance|masuk|pendapatan|dapat)/i.test(lower)

  let title = text
    .replace(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/gi, '')
    .replace(/\b(bca|bank bca|gopay|ovo|bibit|cash|tunai|rekening)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!title) title = isIncome ? 'Pemasukan' : 'Pengeluaran'
  title = title.charAt(0).toUpperCase() + title.slice(1)

  return { title, amount, wallet, isIncome }
}

export default function LandingPage({ userEmail }: { userEmail?: string } = {}) {
  const [messages, setMessages] = useState<PhoneChatItem[]>(INITIAL_MESSAGES)
  const [inputValue, setInputValue] = useState('')
  const [wallets, setWallets] = useState<Record<string, number>>(INITIAL_WALLETS)
  const [liveWallet, setLiveWallet] = useState({
    name: 'Cash',
    amount: INITIAL_WALLETS.Cash,
    delta: 35000,
    isIncome: false,
  })
  const [bumpKey, setBumpKey] = useState(0)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [activeScenario, setActiveScenario] = useState<ScenarioKey>('nongkrong')
  const [activeBentoWallet, setActiveBentoWallet] = useState<string>('Bank BCA')
  const phoneInputRef = useRef<HTMLInputElement | null>(null)

  const handleSendDemoChat = (rawText: string) => {
    const parsed = parseChatDemoMessage(rawText)
    if (!parsed) return

    const prevBalance = wallets[parsed.wallet] ?? 0
    const nextBalance = parsed.isIncome
      ? prevBalance + parsed.amount
      : Math.max(0, prevBalance - parsed.amount)

    setWallets((prev) => ({
      ...prev,
      [parsed.wallet]: nextBalance,
    }))

    setMessages((prev) => [
      ...prev,
      {
        id: 'u-' + Date.now(),
        sender: 'user',
        text: rawText.trim(),
      },
      {
        id: 'b-' + Date.now(),
        sender: 'bot',
        headline: `Siap! 1 ${parsed.isIncome ? 'pemasukan' : 'pengeluaran'} tercatat.`,
        rows: [
          {
            title: parsed.title,
            wallet: parsed.wallet,
            amountText: `${parsed.isIncome ? '+' : ''}${formatRp(parsed.amount)}`,
            isIncome: parsed.isIncome,
          },
        ],
        footer: `Saldo ${parsed.wallet} otomatis ${parsed.isIncome ? 'bertambah' : 'terpotong'}.`,
      },
    ])

    setLiveWallet({
      name: parsed.wallet,
      amount: nextBalance,
      delta: parsed.amount,
      isIncome: parsed.isIncome,
    })
    setInputValue('')
    setBumpKey((k) => k + 1)
  }

  const handleResetDemo = () => {
    setWallets(INITIAL_WALLETS)
    setMessages(INITIAL_MESSAGES)
    setLiveWallet({
      name: 'Cash',
      amount: INITIAL_WALLETS.Cash,
      delta: 35000,
      isIncome: false,
    })
    setBumpKey((k) => k + 1)
  }

  const focusPhoneChat = () => {
    phoneInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => phoneInputRef.current?.focus(), 260)
  }

  const currentScenario = CHAT_SCENARIOS[activeScenario]
  const currentBentoWallet =
    BENTO_WALLETS.find((w) => w.name === activeBentoWallet) || BENTO_WALLETS[0]

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F3FAF6] dark:bg-[#0B1522] journal-dots text-[#0F1B2D] dark:text-[#F3FAF6] font-sans overflow-x-hidden selection:bg-[#34D3A5] selection:text-[#0F1B2D]">
      {/* MAIN CONTAINER: NAVBAR + HERO */}
      <div className="w-full max-w-[1180px] mx-auto px-4 sm:px-8 lg:px-10 pt-5 sm:pt-6 pb-8">
        {/* NAVBAR */}
        <nav className="flex items-center justify-between gap-3 flex-wrap">
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 font-display font-extrabold text-[24px] sm:text-[28px] tracking-tight text-[#0F1B2D] dark:text-[#F3FAF6]"
          >
            <DompiMascot width={34} height={31} />
            <span>dompi.</span>
          </Link>

          <div className="hidden md:flex items-center gap-7 font-medium text-[15px] text-[#4A5B6B] dark:text-[#9BB4CC]">
            <a href="#cara-kerja" className="hover:text-[#0F1B2D] dark:hover:text-white transition-colors">
              Cara Catat
            </a>
            <a href="#fitur" className="hover:text-[#0F1B2D] dark:hover:text-white transition-colors">
              Dompet &amp; Laporan
            </a>
            <Link href="/panduan" className="hover:text-[#0F1B2D] dark:hover:text-white transition-colors">
              Panduan
            </Link>
            <a href="#faq" className="hover:text-[#0F1B2D] dark:hover:text-white transition-colors">
              Tanya Jawab
            </a>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle className="w-9 h-9" />
            {userEmail ? (
              <Link
                href="/beranda"
                className="dompi-btn px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#34D3A5] font-bold text-xs sm:text-sm text-[#0F1B2D] hover:bg-[#19A98A] transition-colors inline-flex items-center gap-1.5"
              >
                <span>Buka Beranda</span>
                <ArrowRight className="w-4 h-4 stroke-[2.6]" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full border-2 border-[#0F1B2D] dark:border-[#2A4766] bg-white/85 dark:bg-[#12243A] font-bold text-xs sm:text-sm text-[#0F1B2D] dark:text-[#F3FAF6] hover:bg-white dark:hover:bg-[#16324F] transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/login"
                  className="dompi-btn px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#34D3A5] font-bold text-xs sm:text-sm text-[#0F1B2D] hover:bg-[#19A98A] transition-colors"
                >
                  Mulai Gratis
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* HERO SECTION */}
        <section id="hero" className="flex flex-col lg:flex-row items-center justify-between gap-10 xl:gap-12 mt-8 sm:mt-10 lg:mt-12">
          {/* Left Copywriting */}
          <div className="w-full lg:flex-1 max-w-[580px] relative">
            <div className="inline-block px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#D9F3EA] dark:bg-[#16324F] border border-[#0F1B2D]/20 dark:border-[#34D3A5]/30 font-bold text-xs sm:text-[13px] text-[#16324F] dark:text-[#34D3A5]">
              Web &amp; Telegram @dompi25_bot
            </div>

            <h1 className="mt-4 sm:mt-5 font-display font-extrabold text-[34px] sm:text-[50px] lg:text-[58px] leading-[1.04] tracking-[-1px] sm:tracking-[-1.5px] text-[#0F1B2D] dark:text-[#F3FAF6]">
              Catat duit tanpa <span className="highlight-yellow dark:px-1.5 dark:rounded-lg">drama.</span>
              <br />
              Tinggal ketik kayak lagi nge-chat.
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-[18px] leading-[1.6] text-[#4A5B6B] dark:text-[#9BB4CC]">
              Gak perlu form panjang atau login m-Banking. Kirim pesan harian, Dompi yang rapihin otomatis.
            </p>

            <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 relative">
              <Link
                href={userEmail ? '/beranda' : '/login'}
                className="dompi-btn dompi-btn-shadow px-6 sm:px-7 py-3.5 sm:py-4 rounded-2xl bg-[#34D3A5] font-bold text-sm sm:text-base text-[#0F1B2D] hover:bg-[#19A98A] transition-colors text-center"
              >
                {userEmail ? 'Buka Beranda →' : 'Mulai Gratis →'}
              </Link>
              <button
                type="button"
                onClick={focusPhoneChat}
                className="dompi-btn px-6 sm:px-7 py-3.5 sm:py-4 rounded-2xl bg-white dark:bg-[#12243A] font-bold text-sm sm:text-base text-[#0F1B2D] dark:text-[#F3FAF6] hover:bg-[#D9F3EA] dark:hover:bg-[#16324F] cursor-pointer text-center"
              >
                Coba obrolan langsung
              </button>

              <svg
                width="110"
                height="58"
                viewBox="0 0 110 58"
                fill="none"
                className="hidden xl:block absolute -right-10 -bottom-10 pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M 6 12 C 34 46, 72 48, 100 22"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray="5 5"
                />
                <path
                  d="M 90 20 L 102 20 L 99 32"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Interactive prompt chips for testing the 3D phone */}
            <div className="mt-7 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#4A5B6B] dark:text-[#9BB4CC] font-semibold">Tes langsung di HP 3D:</span>
              <button
                type="button"
                onClick={() => handleSendDemoChat('Kopi susu 28rb GoPay')}
                className="px-3 py-1.5 rounded-full bg-white dark:bg-[#12243A] border border-[#0F1B2D]/40 dark:border-[#2A4766] font-semibold text-[#0F1B2D] dark:text-[#F3FAF6] hover:bg-[#F2B544] hover:text-[#0F1B2D] hover:border-[#0F1B2D] transition-colors cursor-pointer"
              >
                &ldquo;Kopi susu 28rb GoPay&rdquo;
              </button>
              <button
                type="button"
                onClick={() => handleSendDemoChat('Gaji freelance 1,5jt Rekening')}
                className="px-3 py-1.5 rounded-full bg-white dark:bg-[#12243A] border border-[#0F1B2D]/40 dark:border-[#2A4766] font-semibold text-[#0F1B2D] dark:text-[#F3FAF6] hover:bg-[#D9F3EA] hover:text-[#0F1B2D] hover:border-[#0F1B2D] transition-colors cursor-pointer"
              >
                &ldquo;Gaji freelance 1,5jt Rekening&rdquo;
              </button>
            </div>

            {/* Subtle Trust Badges */}
            <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9F3EA] dark:bg-[#16324F] text-[#0E7C66] dark:text-[#34D3A5] border border-[#0F1B2D]/25 dark:border-[#2A4766]">
                <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                <span>Tanpa login m-Banking</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#12243A] text-[#16324F] dark:text-[#F3FAF6] border border-[#0F1B2D]/25 dark:border-[#2A4766]">
                <Bot className="w-3.5 h-3.5 stroke-[2.4] text-[#19A98A]" />
                <span>Sinkron Web &amp; Telegram</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE8E6] dark:bg-[#2A1D24] text-[#0F1B2D] dark:text-[#FF7A70] border border-[#0F1B2D]/25 dark:border-[#FF7A70]/30">
                <ShieldCheck className="w-3.5 h-3.5 stroke-[2.4]" />
                <span>Privat per Akun</span>
              </span>
            </div>
          </div>

          {/* Right: 3D THREE.JS SMARTPHONE + LAYERED BACKDROP + FLOATING LIVE WALLET CARD */}
          <div className="relative w-full max-w-[430px] lg:w-[430px] shrink-0 mx-auto lg:mx-0 py-2 sm:py-3 px-0 sm:px-3">
            <div
              className="hidden sm:block absolute inset-x-4 top-8 bottom-8 rounded-[44px] bg-[#D9F3EA] dark:bg-[#102238] border-2 border-dashed border-[#19A98A] -rotate-[4deg] pointer-events-none"
              aria-hidden="true"
            />
            <div
              className="hidden sm:block absolute right-2 bottom-5 w-28 h-28 rounded-[28px] bg-[#34D3A5] border-2 border-[#0F1B2D] rotate-[8deg] pointer-events-none"
              aria-hidden="true"
            />

            {/* Signature Tilted Yellow Sticker Badge (Top-Right) */}
            <div className="hidden sm:flex absolute -top-1 right-0 sm:-right-2 z-30 rotate-[6deg] px-4 py-2 rounded-xl bg-[#F2B544] border-2 border-[#0F1B2D] shadow-[3px_3px_0_#0F1B2D] font-bold text-[13px] text-[#0F1B2D] items-center gap-2 pointer-events-none">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0F1B2D"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12l5 5 9-10" />
              </svg>
              <span>Tercatat otomatis</span>
            </div>

            {/* Functional Live Floating Balance Mini-Card (Bottom-Left, desktop/tablet) */}
            <div
              key={`desk-${bumpKey}`}
              className="hidden sm:block absolute -left-4 lg:-left-10 xl:-left-16 bottom-10 z-30 w-44 p-3 rounded-2xl bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] shadow-[4px_4px_0_#0F1B2D] bump pointer-events-none"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#4A5B6B] dark:text-[#9BB4CC]">
                <span>Saldo {liveWallet.name}</span>
                <span className="w-2 h-2 rounded-full bg-[#34D3A5] border border-[#0F1B2D]" />
              </div>
              <div className="font-display font-extrabold text-xl text-[#0F1B2D] dark:text-[#F3FAF6] tracking-tight mt-0.5">
                {formatRp(liveWallet.amount)}
              </div>
              <div
                className={`mt-1 inline-block px-2 py-0.5 rounded-full border border-[#0F1B2D] text-[10px] font-extrabold text-[#0F1B2D] ${
                  liveWallet.isIncome ? 'bg-[#34D3A5]' : 'bg-[#FFE8E6]'
                }`}
              >
                {liveWallet.isIncome ? '+' : '-'}
                {formatRp(liveWallet.delta)} barusan
              </div>
            </div>

            {/* 3D Three.js Phone Stage */}
            <Phone3DStage
              messages={messages}
              inputValue={inputValue}
              onInputChange={setInputValue}
              onSendMessage={handleSendDemoChat}
              onResetChat={handleResetDemo}
              inputRef={phoneInputRef}
              bounceKey={bumpKey}
            />

            {/* Mobile Live Wallet Card (below 3D phone on <640px so no overflow) */}
            <div
              key={`mob-${bumpKey}`}
              className="sm:hidden mt-3 w-full max-w-[320px] mx-auto p-3 rounded-2xl bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] shadow-[3px_3px_0_#0F1B2D] flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-[11px] font-bold text-[#4A5B6B] dark:text-[#9BB4CC]">
                  Saldo {liveWallet.name}
                </div>
                <div className="font-display font-extrabold text-lg text-[#0F1B2D] dark:text-[#F3FAF6]">
                  {formatRp(liveWallet.amount)}
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full border border-[#0F1B2D] text-[10px] font-extrabold text-[#0F1B2D] shrink-0 ${
                  liveWallet.isIncome ? 'bg-[#34D3A5]' : 'bg-[#FFE8E6]'
                }`}
              >
                {liveWallet.isIncome ? '+' : '-'}
                {formatRp(liveWallet.delta)} barusan
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* PLAYFUL BELOW-THE-FOLD SECTIONS */}
      <main className="space-y-24 sm:space-y-28 pt-12 sm:pt-16 pb-20">
        {/* 1. PLAYFUL ASYMMETRIC BENTO SHOWCASE */}
        <section id="fitur" className="max-w-[1180px] mx-auto px-5 sm:px-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-display font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D] shadow-brutal-sm">
                <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>KENAPA DOMPI SERU DIPAKAI</span>
              </span>
              <h2 className="text-3xl sm:text-[40px] font-extrabold font-display tracking-tight leading-[1.08] text-[#0F1B2D] dark:text-[#F3FAF6]">
                Bukan aplikasi keuangan yang{' '}
                <span className="highlight-yellow dark:px-1.5 dark:rounded-lg">
                  bikin pusing.
                </span>
              </h2>
            </div>
            <p className="text-sm text-[#4A5B6B] dark:text-[#9BB4CC] max-w-sm font-medium">
              Dirancang kayak buku catatan struk harian yang hidup—klik skenario di bawah buat lihat Dompi bekerja.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* BENTO TILE 1 (7 cols): Live Interactive 1 Chat -> Banyak Struk */}
            <div className="lg:col-span-7 dompi-hero-box p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#0E7C66] dark:text-[#34D3A5]">
                    01 • 1 CHAT = BANYAK STRUK
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold font-display mt-0.5">
                    Ngetik panjang? Dompi pecah otomatis.
                  </h3>
                </div>

                {/* Scenario Switcher Pills */}
                <div className="flex items-center gap-1.5 bg-[#F3FAF6] dark:bg-[#0B1522] p-1 rounded-full border-2 border-[#0F1B2D] dark:border-[#2A4766]">
                  {(Object.keys(CHAT_SCENARIOS) as ScenarioKey[]).map((key) => {
                    const isActive = activeScenario === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveScenario(key)}
                        className={`px-3 py-1 rounded-full text-xs font-display font-bold transition cursor-pointer ${
                          isActive
                            ? 'bg-[#34D3A5] text-[#0F1B2D] border border-[#0F1B2D] shadow-brutal-sm'
                            : 'text-[#4A5B6B] dark:text-[#9BB4CC] hover:text-[#0F1B2D]'
                        }`}
                      >
                        {CHAT_SCENARIOS[key].label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Interactive Chat -> Receipt Flow */}
              <div className="space-y-3">
                <div className="flex justify-end">
                  <div className="px-4 py-2.5 rounded-[18px_18px_4px_18px] bg-[#16324F] text-[#F3FAF6] border-2 border-[#0F1B2D] text-xs sm:text-sm font-medium max-w-md shadow-brutal-sm">
                    &ldquo;{currentScenario.chat}&rdquo;
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-[11px] font-display font-extrabold text-[#19A98A]">
                  <span className="h-[1.5px] flex-1 border-t-2 border-dashed border-[#19A98A]/50" />
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D9F3EA] text-[#0F1B2D] border border-[#0F1B2D]">
                    {currentScenario.headline}
                  </span>
                  <span className="h-[1.5px] flex-1 border-t-2 border-dashed border-[#19A98A]/50" />
                </div>

                <div className="rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] overflow-hidden">
                  {currentScenario.items.map((item, idx) => (
                    <div
                      key={item.title}
                      className={`px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm ${
                        idx > 0 ? 'border-t-[1.5px] border-dashed border-[#19A98A]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg border border-[#0F1B2D] flex items-center justify-center shrink-0 ${
                            item.isIncome ? 'bg-[#D9F3EA]' : 'bg-[#FFE8E6]'
                          }`}
                        >
                          {item.isIncome ? (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-[#0F1B2D] stroke-[2.6]" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#0F1B2D] stroke-[2.6]" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold truncate">{item.title}</div>
                          <div className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC]">
                            {item.category} · {item.wallet}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`font-display font-extrabold whitespace-nowrap ${
                          item.isIncome ? 'text-[#0E7C66] dark:text-[#34D3A5]' : ''
                        }`}
                      >
                        {item.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* BENTO TILE 2 (5 cols): Navy Interactive Mini Kantong Dompet */}
            <div className="lg:col-span-5 rounded-[26px] bg-[#16324F] text-[#F3FAF6] border-2 border-[#0F1B2D] p-6 shadow-[5px_5px_0_#0F1B2D] flex flex-col justify-between gap-5 relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#19A98A]/25 pointer-events-none" />
              <div className="absolute right-6 bottom-6 w-12 h-12 rounded-full bg-[#F2B544]/15 pointer-events-none" />

              <div className="relative z-10 space-y-1">
                <span className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#34D3A5]">
                  02 • SEMUA KANTONG TERPANTAU
                </span>
                <div className="flex items-baseline justify-between gap-2 pt-1">
                  <div>
                    <div className="text-[11px] text-[#D9F3EA]/75 font-semibold">
                      {currentBentoWallet.name} · {currentBentoWallet.tag}
                    </div>
                    <div className="font-display font-extrabold text-3xl tracking-tight mt-0.5">
                      {formatRp(currentBentoWallet.balance)}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] text-[11px] font-extrabold">
                    {currentBentoWallet.share}% porsi
                  </span>
                </div>
              </div>

              <div className="relative z-10 space-y-2">
                {BENTO_WALLETS.map((w) => {
                  const isSelected = w.name === activeBentoWallet
                  return (
                    <button
                      key={w.name}
                      type="button"
                      onClick={() => setActiveBentoWallet(w.name)}
                      className={`w-full px-3.5 py-2.5 rounded-2xl border-2 border-[#0F1B2D] flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#34D3A5] text-[#0F1B2D] shadow-[2px_2px_0_#0F1B2D]'
                          : 'bg-white/10 text-[#F3FAF6] hover:bg-white/15'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-[#0F1B2D] shrink-0"
                          style={{ background: w.dot }}
                        />
                        <span className="font-bold text-xs sm:text-sm truncate">{w.name}</span>
                      </div>
                      <span className="font-display font-extrabold text-xs sm:text-sm whitespace-nowrap">
                        {formatRp(w.balance)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* BENTO TILE 3 (5 cols): Tilted Coin Sticky Note "Deteksi Bocor Halus" */}
            <div className="lg:col-span-5 rounded-[26px] bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D] p-6 shadow-[5px_5px_0_#0F1B2D] -rotate-[0.7deg] hover:rotate-0 transition-transform flex flex-col justify-between gap-5">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white border-2 border-[#0F1B2D] flex items-center justify-center shrink-0 shadow-brutal-sm">
                  <DompiMascot width={28} height={25} />
                </div>
                <div>
                  <span className="text-[10px] font-display font-extrabold uppercase tracking-wider text-[#0F1B2D]/70">
                    03 • DETEKSI BOCOR HALUS
                  </span>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl leading-snug">
                    &ldquo;Pengeluaran makanmu minggu ini turun 18%!&rdquo;
                  </h3>
                </div>
              </div>

              <div className="space-y-3 bg-white/85 rounded-2xl border-2 border-[#0F1B2D] p-4">
                {[
                  { label: 'Makan & Ngopi', pct: 30, bar: 'bg-[#F2B544]', w: '68%' },
                  { label: 'Belanja & Kebutuhan', pct: 25, bar: 'bg-[#34D3A5]', w: '54%' },
                  { label: 'Tagihan & Langganan', pct: 15, bar: 'bg-[#C4B5FD]', w: '36%' },
                ].map((pos) => (
                  <div key={pos.label}>
                    <div className="flex justify-between text-[11px] font-bold mb-1">
                      <span>{pos.label}</span>
                      <span>{pos.pct}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-[#F3FAF6] border-2 border-[#0F1B2D] overflow-hidden">
                      <div
                        className={`h-full border-r-2 border-[#0F1B2D] ${pos.bar}`}
                        style={{ width: pos.w }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* BENTO TILE 4 (7 cols): Soft Mint "Sinkron Web & Telegram" */}
            <div className="lg:col-span-7 rounded-[26px] bg-[#D9F3EA] dark:bg-[#102238] border-2 border-[#0F1B2D] dark:border-[#2A4766] p-6 sm:p-7 shadow-[5px_5px_0_#0F1B2D] flex flex-col justify-between gap-5">
              <div className="space-y-1">
                <span className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#0E7C66] dark:text-[#34D3A5]">
                  04 • SINKRON WEB &amp; TELEGRAM
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold font-display">
                  Kirim di Telegram, langsung rapi di Jurnal Web.
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
                  Lagi buru-buru di parkiran atau kasir? Chat ke @dompi25_bot, laporan di web ikut ter-update otomatis.
                </p>
              </div>

              {/* Visual Bridge: Telegram Bubble -> Receipt Row */}
              <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-3">
                <div className="sm:col-span-5 p-3.5 rounded-2xl bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] shadow-brutal-sm space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#0E7C66] dark:text-[#34D3A5]">
                    <Send className="w-3 h-3 stroke-[2.5]" />
                    <span>TELEGRAM @dompi25_bot</span>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[#16324F] text-[#F3FAF6] text-xs font-medium">
                    Es teh manis 8rb Cash
                  </div>
                </div>

                <div className="sm:col-span-1 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-[#34D3A5] border-2 border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D] rotate-90 sm:rotate-0">
                    <ArrowRight className="w-4 h-4 stroke-[2.8]" />
                  </div>
                </div>

                <div className="sm:col-span-5 p-3.5 rounded-2xl bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] shadow-brutal-sm space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-extrabold text-[#4A5B6B] dark:text-[#9BB4CC]">
                    <span>JURNAL WEB</span>
                    <span className="text-[#0E7C66] dark:text-[#34D3A5]">● TERSINKRON</span>
                  </div>
                  <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border border-dashed border-[#19A98A] text-xs">
                    <span className="font-bold">Es teh manis · Cash</span>
                    <strong className="font-display font-extrabold">-Rp8.000</strong>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold text-[#0F1B2D]">
                <span className="px-3 py-1 rounded-full bg-white border border-[#0F1B2D]">
                  Tanpa login m-Banking
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-[#0F1B2D]">
                  Ekspor CSV kapan saja
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-[#0F1B2D]">
                  100% Gratis Harian
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CARA KERJA — 3 TACTILE TILTED STAMP CARDS */}
        <section id="cara-kerja" className="max-w-[1180px] mx-auto px-5 sm:px-10 space-y-10">
          <div className="space-y-3 text-center max-w-2xl mx-auto">
            <span className="inline-block text-xs font-display font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#D9F3EA] text-[#0F1B2D] border-2 border-[#0F1B2D] shadow-brutal-sm">
              60 DETIK LANGSUNG JALAN
            </span>
            <h2 className="text-3xl sm:text-[40px] font-extrabold font-display tracking-tight text-[#0F1B2D] dark:text-[#F3FAF6]">
              Cara Pakai yang Gak Ribet
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Step 1 */}
            <div className="dompi-card p-6 flex flex-col justify-between gap-5 -rotate-[1deg] hover:rotate-0 hover:-translate-y-1.5 transition-all">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] text-[11px] font-display font-extrabold">
                    LANGKAH 01
                  </span>
                  <Wallet className="w-5 h-5 text-[#19A98A] stroke-[2.4]" />
                </div>
                <h3 className="text-xl font-extrabold font-display">Daftar Akun Gratis</h3>
                <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed">
                  Masuk pakai email dalam hitungan detik. Dompi langsung siapkan kantong awal untukmu.
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border border-dashed border-[#19A98A] flex items-center gap-2 text-[11px] font-bold">
                <span className="px-2.5 py-1 rounded-full bg-white dark:bg-[#12243A] border border-[#0F1B2D]">
                  Cash
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#16324F] text-[#F3FAF6] border border-[#0F1B2D]">
                  Rekening Utama
                </span>
                <span className="text-[#0E7C66] dark:text-[#34D3A5] ml-auto">Siap!</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="dompi-card p-6 bg-[#FFFDF5] dark:bg-[#12243A] flex flex-col justify-between gap-5 rotate-[1deg] hover:rotate-0 hover:-translate-y-1.5 transition-all">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D] text-[11px] font-display font-extrabold">
                    LANGKAH 02
                  </span>
                  <Send className="w-5 h-5 text-[#F2B544] stroke-[2.4]" />
                </div>
                <h3 className="text-xl font-extrabold font-display">Sambungkan Telegram</h3>
                <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed">
                  Klik &ldquo;Hubungkan ke Telegram&rdquo; di Pengaturan lalu tekan START di bot @dompi25_bot.
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#D9F3EA]/70 dark:bg-[#0B1522] border border-dashed border-[#19A98A] flex items-center justify-between text-[11px] font-bold">
                <span className="font-mono">/start @dompi25_bot</span>
                <span className="inline-flex items-center gap-1 text-[#0E7C66] dark:text-[#34D3A5]">
                  <span className="w-2 h-2 rounded-full bg-[#34D3A5]" />
                  Online
                </span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="dompi-card p-6 bg-[#D9F3EA]/55 dark:bg-[#12243A] flex flex-col justify-between gap-5 -rotate-[0.8deg] hover:rotate-0 hover:-translate-y-1.5 transition-all">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#16324F] text-[#F3FAF6] border-2 border-[#0F1B2D] text-[11px] font-display font-extrabold">
                    LANGKAH 03
                  </span>
                  <Sparkles className="w-5 h-5 text-[#19A98A] stroke-[2.4]" />
                </div>
                <h3 className="text-xl font-extrabold font-display">Catat Sambil Chat</h3>
                <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed">
                  Tiap habis jajan, transfer, atau gajian, tinggal kirim chat. Jurnal strukmu langsung terisi.
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-white dark:bg-[#0B1522] border border-dashed border-[#19A98A] flex items-center justify-between text-[11px] font-bold">
                <span>&ldquo;Bakso 35rb Cash&rdquo;</span>
                <span className="px-2 py-0.5 rounded-full bg-[#34D3A5] text-[#0F1B2D] border border-[#0F1B2D]">
                  Tercatat ✓
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FAQ — MASCOT HELPER + NUMBERED ACCORDION */}
        <section id="faq" className="max-w-[1180px] mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Helper Card */}
            <div className="lg:col-span-5 rounded-[26px] bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D] p-6 sm:p-7 shadow-[5px_5px_0_#0F1B2D] -rotate-[0.8deg]">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#0F1B2D] flex items-center justify-center shadow-brutal-sm">
                  <DompiMascot width={30} height={27} />
                </div>
                <span className="text-xs font-display font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white border border-[#0F1B2D]">
                  TANYA JAWAB
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight leading-tight">
                Masih ragu? Santai, tanya Dompi aja.
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#0F1B2D]/80 mt-2 leading-relaxed">
                Gak perlu kartu kredit, gak perlu login bank, dan bebas dicoba langsung di HP 3D di atas.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={focusPhoneChat}
                  className="dompi-btn px-4 py-2.5 rounded-full bg-white text-[#0F1B2D] text-xs font-display font-extrabold cursor-pointer"
                >
                  Tes di HP 3D ↑
                </button>
                <Link
                  href="/demo"
                  className="dompi-btn px-4 py-2.5 rounded-full bg-[#16324F] text-[#F3FAF6] text-xs font-display font-extrabold"
                >
                  Intip Jurnal Demo →
                </Link>
              </div>
            </div>

            {/* Right Accordion */}
            <div className="lg:col-span-7 space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div
                    key={idx}
                    className={`dompi-card overflow-hidden transition-colors ${
                      isOpen ? 'bg-[#FFFDF5] dark:bg-[#12243A]' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left font-display font-bold text-xs sm:text-sm text-[#0F1B2D] dark:text-[#F3FAF6] cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-xl border-2 border-[#0F1B2D] flex items-center justify-center text-[11px] font-extrabold shrink-0 transition-colors ${
                            isOpen
                              ? 'bg-[#34D3A5] text-[#0F1B2D]'
                              : 'bg-[#D9F3EA] text-[#0F1B2D]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span>{faq.q}</span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 stroke-[2.5] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pl-14 sm:pl-16 text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed border-t border-dashed border-[#19A98A]/50 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 4. FINAL CTA — PLAYFUL GOLDEN JOURNAL PASS */}
        <section className="max-w-[1180px] mx-auto px-5 sm:px-10">
          <div className="rounded-[28px] bg-[#16324F] text-[#F3FAF6] border-2 border-[#0F1B2D] p-6 sm:p-10 shadow-[6px_6px_0_#0F1B2D] relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-[#19A98A]/25 pointer-events-none" />
            <div className="absolute left-10 -bottom-10 w-24 h-24 rounded-full bg-[#F2B544]/15 pointer-events-none" />

            <div className="relative z-10 border-2 border-dashed border-[#34D3A5]/45 rounded-[22px] p-5 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D] text-xs font-display font-extrabold rotate-[-1deg]">
                  <DompiMascot width={20} height={18} />
                  <span>100% GRATIS DIPAKAI HARIAN</span>
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display tracking-tight leading-[1.06]">
                  Dompet rapi, kepala{' '}
                  <span className="inline-block px-2 py-0.5 rounded-xl bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] rotate-[1deg]">
                    tenang.
                  </span>
                </h2>
                <p className="text-xs sm:text-base text-[#D9F3EA]/85 font-medium">
                  Mulai jurnal struk harianmu dalam 60 detik. Gak ada lagi drama lupa duit habis buat apa.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 w-full sm:w-auto shrink-0">
                <Link
                  href={userEmail ? '/beranda' : '/login'}
                  className="dompi-btn dompi-btn-shadow inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] text-sm sm:text-base font-display font-extrabold"
                >
                  <span>{userEmail ? 'Buka Beranda →' : 'Mulai Gratis Sekarang →'}</span>
                </Link>
                <Link
                  href="/demo"
                  className="dompi-btn inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white hover:bg-[#D9F3EA] text-[#0F1B2D] text-sm sm:text-base font-display font-bold"
                >
                  <MessageSquare className="w-4 h-4 stroke-[2.4]" />
                  <span>Lihat Jurnal Demo</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-[#0F1B2D] dark:border-[#2A4766] bg-white dark:bg-[#0F1E31] py-10 px-5 sm:px-10">
        <div className="max-w-[1180px] mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <DompiMascot width={32} height={29} />
              <span className="font-display font-extrabold text-xl text-[#0F1B2D] dark:text-[#F3FAF6]">
                dompi.
              </span>
            </div>
            <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC]">
              Jurnal keuangan praktis dan santai untuk siapa saja di Indonesia.
            </p>
          </div>

          <div className="pt-5 border-t border-dashed border-[#19A98A]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4A5B6B] dark:text-[#9BB4CC]">
            <span>© 2026 dompi. — Catat duit tanpa drama.</span>
            <span className="font-display font-bold text-[#0F1B2D] dark:text-[#F3FAF6]">
              Made in Indonesia
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
