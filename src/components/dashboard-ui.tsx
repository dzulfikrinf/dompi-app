'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Loader2,
  Plus,
  Trash2,
  X,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
} from 'lucide-react'
import AppLayout from '@/components/layout/app-layout'
import { DompiMascot } from '@/components/brand/dompi-mascot'
import { ThemeToggle } from '@/components/theme-toggle'
import { calculateWalletBalances } from '@/lib/types/wallet'
import { sendChatMessageAction } from '@/app/chat/actions'
import { deleteTransactionAction } from '@/app/transaksi/actions'
import { transferWalletAction } from '@/app/dompet/actions'

type Transaction = {
  id: number
  tanggal: string
  kategori: string
  nominal: number
  tipe: 'Pengeluaran' | 'Pemasukan'
  dompet?: string
  deskripsi: string
}

type Wallet = {
  id: number
  nama: string
  tipe: string
  saldo_awal: number
}

type DashboardUIProps = {
  data: Transaction[]
  wallets: Wallet[]
  userEmail?: string
}

const WALLET_DOT_COLORS = ['#34D3A5', '#19A98A', '#F2B544', '#FF7A70', '#C4B5FD']
const CATEGORY_BAR_COLORS = ['bg-[#F2B544]', 'bg-[#34D3A5]', 'bg-[#C4B5FD]', 'bg-[#FF7A70]']

function formatRp(num: number) {
  return 'Rp' + Math.abs(Math.round(num)).toLocaleString('id-ID')
}

function formatCompactRp(num: number) {
  const abs = Math.abs(num)
  if (abs >= 1000000) {
    return 'Rp' + (abs / 1000000).toFixed(1).replace('.', ',') + 'jt'
  }
  if (abs >= 1000) {
    return 'Rp' + Math.round(abs / 1000) + 'rb'
  }
  return 'Rp' + Math.round(abs)
}

function formatReceiptDateLabel(isoDate: string) {
  const today = new Date().toISOString().split('T')[0]
  if (isoDate === today) return 'Hari ini'
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getCutoffDateString(anchorDate: Date, days: number): string {
  const d = new Date(anchorDate)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - (days - 1))
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseNaturalDemoInput(raw: string, wallets: Wallet[], fallbackWallet?: string) {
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
  const matchedWallet = wallets.find((w) => {
    const wLower = w.nama.toLowerCase()
    return (
      lower.includes(wLower) ||
      (wLower.includes('bca') && (lower.includes('bca') || lower.includes('rekening'))) ||
      (wLower.includes('tunai') && (lower.includes('cash') || lower.includes('tunai'))) ||
      (wLower.includes('reksadana') && (lower.includes('bibit') || lower.includes('reksadana')))
    )
  })
  const walletName = matchedWallet?.nama || fallbackWallet || wallets[0]?.nama || 'Cash'

  const isIncome = /(gaji|bonus|freelance|masuk|pendapatan|dapat)/i.test(lower)
  let category = isIncome ? 'Pemasukan' : 'Harian'
  if (/(makan|kopi|bakso|padang|minum|jajan|soto|cafe|nasi)/i.test(lower)) category = 'Makanan & Minuman'
  else if (/(bensin|ojol|grab|gojek|parkir|tol)/i.test(lower)) category = 'Transportasi'
  else if (/(belanja|mart|supermarket|sabun|baju)/i.test(lower)) category = 'Belanja'
  else if (/(listrik|wifi|netflix|spotify|tagihan|pulsa)/i.test(lower)) category = 'Tagihan'
  else if (/(reksadana|bibit|saham|invest)/i.test(lower)) category = 'Investasi'

  let title = text
    .replace(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/gi, '')
    .replace(/\b(bca|bank bca|gopay|ovo|bibit|cash|tunai|rekening|reksadana)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!title) title = isIncome ? 'Pemasukan baru' : 'Pengeluaran cepat'
  title = title.charAt(0).toUpperCase() + title.slice(1)

  return {
    title,
    amount,
    walletName,
    category,
    tipe: (isIncome ? 'Pemasukan' : 'Pengeluaran') as 'Pemasukan' | 'Pengeluaran',
  }
}

export default function DashboardUI({
  data,
  wallets,
  userEmail,
}: DashboardUIProps) {
  const router = useRouter()
  const isDemo = userEmail === 'demo@dompi.app'

  const [transactions, setTransactions] = useState<Transaction[]>(data)
  const [prevData, setPrevData] = useState<Transaction[]>(data)
  if (data !== prevData) {
    setPrevData(data)
    setTransactions(data)
  }

  const [selectedWalletName, setSelectedWalletName] = useState<string>('all')
  const [journalInput, setJournalInput] = useState('')
  const [isSubmittingJournal, setIsSubmittingJournal] = useState(false)
  const [replyBanner, setReplyBanner] = useState<string | null>(null)

  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)
  const [isDeletingTx, setIsDeletingTx] = useState(false)

  const [isTransferOpen, setIsTransferOpen] = useState(false)
  const [transferFrom, setTransferFrom] = useState('')
  const [transferTo, setTransferTo] = useState('')
  const [transferAmount, setTransferAmount] = useState('250000')
  const [transferNote, setTransferNote] = useState('')
  const [isTransferring, setIsTransferring] = useState(false)

  const [toastMsg, setToastMsg] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev))
    }, 2800)
  }

  // Always calculate cumulative wallet balances across ALL transactions
  const { walletsWithBalance, totalSaldoTerkini } = useMemo(() => {
    const normalized = wallets.map((w) => ({
      ...w,
      user_id: '',
    }))
    return calculateWalletBalances(normalized, transactions)
  }, [wallets, transactions])

  const activeWallet = useMemo(
    () =>
      selectedWalletName === 'all'
        ? null
        : walletsWithBalance.find(
            (w) => w.nama.toLowerCase() === selectedWalletName.toLowerCase()
          ) || null,
    [selectedWalletName, walletsWithBalance]
  )

  // Wallet-scoped transactions
  const walletScopedTransactions = useMemo(() => {
    if (selectedWalletName === 'all') return transactions
    return transactions.filter(
      (tx) => (tx.dompet || '').toLowerCase() === selectedWalletName.toLowerCase()
    )
  }, [transactions, selectedWalletName])

  // Anchor 30-day window (in demo mode anchor to latest demo transaction date)
  const last30Transactions = useMemo(() => {
    let anchor = new Date()
    if (isDemo && walletScopedTransactions.length > 0) {
      const latest = walletScopedTransactions[0].tanggal
      const parsed = new Date(`${latest}T00:00:00`)
      if (!isNaN(parsed.getTime())) anchor = parsed
    }
    const cutoff30 = getCutoffDateString(anchor, 30)
    return walletScopedTransactions.filter((t) => t.tanggal >= cutoff30)
  }, [walletScopedTransactions, isDemo])

  const flow30Income = useMemo(
    () =>
      last30Transactions
        .filter((t) => t.tipe === 'Pemasukan')
        .reduce((sum, t) => sum + Number(t.nominal), 0),
    [last30Transactions]
  )

  const flow30Expense = useMemo(
    () =>
      last30Transactions
        .filter((t) => t.tipe === 'Pengeluaran')
        .reduce((sum, t) => sum + Number(t.nominal), 0),
    [last30Transactions]
  )

  const flow30Surplus = flow30Income - flow30Expense

  // Top 4 Spending Categories (30 days, excluding internal transfer rows)
  const topCategories = useMemo(() => {
    const expenses = last30Transactions.filter(
      (t) => t.tipe === 'Pengeluaran' && t.kategori !== 'Transfer Keluar'
    )
    const total = expenses.reduce((sum, t) => sum + Number(t.nominal), 0)
    if (total === 0) return []

    const map = new Map<string, { kategori: string; nominal: number; count: number }>()
    expenses.forEach((t) => {
      const prev = map.get(t.kategori) || { kategori: t.kategori, nominal: 0, count: 0 }
      prev.nominal += Number(t.nominal)
      prev.count += 1
      map.set(t.kategori, prev)
    })

    return Array.from(map.values())
      .sort((a, b) => b.nominal - a.nominal)
      .slice(0, 4)
      .map((item) => ({
        ...item,
        pct: Math.max(1, Math.round((item.nominal / total) * 100)),
      }))
  }, [last30Transactions])

  // Latest 5 transactions for quick confirmation
  const recentTransactions = useMemo(
    () => walletScopedTransactions.slice(0, 5),
    [walletScopedTransactions]
  )

  // Spending averages & Financial Health Status
  const { monthlyAvgExpense, dailyAvgExpense, flowStatus } = useMemo(() => {
    const allExpenses = walletScopedTransactions.filter(
      (t) => t.tipe === 'Pengeluaran' && t.kategori !== 'Transfer Keluar'
    )
    const totalAllExpense = allExpenses.reduce((sum, t) => sum + Number(t.nominal), 0)
    const distinctMonths = new Set(
      allExpenses.map((t) => t.tanggal.slice(0, 7)).filter(Boolean)
    )
    const monthCount = Math.max(1, distinctMonths.size)
    const monthlyAvg = totalAllExpense / monthCount

    const spending30 = last30Transactions
      .filter((t) => t.tipe === 'Pengeluaran' && t.kategori !== 'Transfer Keluar')
      .reduce((sum, t) => sum + Number(t.nominal), 0)
    const dailyAvg = spending30 / 30

    if (flow30Income === 0 && flow30Expense === 0) {
      return {
        monthlyAvgExpense: monthlyAvg,
        dailyAvgExpense: dailyAvg,
        flowStatus: {
          badge: 'Netral',
          badgeBg: 'bg-white text-[#0F1B2D]',
          headline: 'Belum ada mutasi 30 hari terakhir.',
          tone: 'neutral' as const,
        },
      }
    }

    if (flow30Surplus < 0) {
      return {
        monthlyAvgExpense: monthlyAvg,
        dailyAvgExpense: dailyAvg,
        flowStatus: {
          badge: 'Defisit · Perlu Rem',
          badgeBg: 'bg-[#FF7A70] text-[#0F1B2D]',
          headline: `Keluar lebih besar ${formatCompactRp(Math.abs(flow30Surplus))} dari masuk (30 hr).`,
          tone: 'danger' as const,
        },
      }
    }

    const savingsRate = flow30Income > 0 ? Math.round((flow30Surplus / flow30Income) * 100) : 0
    if (savingsRate < 10) {
      return {
        monthlyAvgExpense: monthlyAvg,
        dailyAvgExpense: dailyAvg,
        flowStatus: {
          badge: 'Tipis · Waspada',
          badgeBg: 'bg-[#FFE8E6] text-[#0F1B2D]',
          headline: `Surplus tipis (${savingsRate}%), jaga ritme jajan harian.`,
          tone: 'warn' as const,
        },
      }
    }

    if (savingsRate < 30) {
      return {
        monthlyAvgExpense: monthlyAvg,
        dailyAvgExpense: dailyAvg,
        flowStatus: {
          badge: 'Cukup Sehat',
          badgeBg: 'bg-[#D9F3EA] text-[#0F1B2D]',
          headline: `Arus saldo positif, ${savingsRate}% pemasukan tersimpan.`,
          tone: 'good' as const,
        },
      }
    }

    return {
      monthlyAvgExpense: monthlyAvg,
      dailyAvgExpense: dailyAvg,
      flowStatus: {
        badge: 'Sangat Sehat',
        badgeBg: 'bg-[#34D3A5] text-[#0F1B2D]',
        headline: `Arus kas kuat! ${savingsRate}% pemasukan aman tersimpan.`,
        tone: 'great' as const,
      },
    }
  }, [walletScopedTransactions, last30Transactions, flow30Income, flow30Expense, flow30Surplus])

  const submitQuickJournal = async (rawText: string) => {
    const text = rawText.trim()
    if (!text || isSubmittingJournal) return

    setIsSubmittingJournal(true)

    if (isDemo) {
      const parsed = parseNaturalDemoInput(
        text,
        wallets,
        selectedWalletName !== 'all' ? selectedWalletName : undefined
      )
      if (parsed) {
        const today = new Date().toISOString().split('T')[0]
        const newTx: Transaction = {
          id: Date.now(),
          tanggal: today,
          kategori: parsed.category,
          nominal: parsed.amount,
          tipe: parsed.tipe,
          dompet: parsed.walletName,
          deskripsi: parsed.title,
        }
        setTransactions((prev) => [newTx, ...prev])
        setReplyBanner(
          `Tercatat: ${parsed.title} (${parsed.tipe === 'Pemasukan' ? '+' : '-'}${formatRp(parsed.amount)}) — Saldo ${parsed.walletName} diperbarui.`
        )
        showToast(`${parsed.title} (${formatRp(parsed.amount)}) tercatat`)
        setJournalInput('')
      }
      setIsSubmittingJournal(false)
      return
    }

    try {
      const res = await sendChatMessageAction(text, [])
      if (res.success) {
        if (res.affectedTransactions && res.affectedTransactions.length > 0) {
          const added = res.affectedTransactions.map((t) => ({
            id: t.id,
            tanggal: t.tanggal,
            kategori: t.kategori,
            nominal: Number(t.nominal),
            tipe: t.tipe,
            dompet: t.dompet,
            deskripsi: t.deskripsi,
          }))
          setTransactions((prev) => {
            const existingIds = new Set(prev.map((p) => p.id))
            const uniqueNew = added.filter((a) => !existingIds.has(a.id))
            return [...uniqueNew, ...prev]
          })
          const first = added[0]
          setReplyBanner(
            added.length > 1
              ? `${added.length} catatan berhasil disimpan otomatis ke jurnalmu.`
              : `Tercatat: ${first.deskripsi} (${first.tipe === 'Pemasukan' ? '+' : '-'}${formatRp(first.nominal)}) — ${first.dompet || 'Cash'}.`
          )
          showToast(`${added.length} catatan tersimpan`)
        } else {
          setReplyBanner(res.reply || 'Berhasil diproses oleh Dompi.')
          showToast('Pesan diproses Dompi')
        }
        setJournalInput('')
        router.refresh()
      } else {
        showToast(res.error || 'Gagal mencatat transaksi')
      }
    } catch {
      showToast('Terjadi gangguan koneksi ke Dompi')
    } finally {
      setIsSubmittingJournal(false)
    }
  }

  const handleDeleteSelectedTx = async () => {
    if (!selectedTx || isDeletingTx) return
    setIsDeletingTx(true)

    if (isDemo) {
      setTransactions((prev) => prev.filter((t) => t.id !== selectedTx.id))
      setSelectedTx(null)
      setIsDeletingTx(false)
      showToast('Catatan dihapus & saldo dikembalikan')
      return
    }

    try {
      const res = await deleteTransactionAction(selectedTx.id)
      if (res.success) {
        setTransactions((prev) => prev.filter((t) => t.id !== selectedTx.id))
        setSelectedTx(null)
        showToast('Catatan dihapus & saldo dikembalikan')
        router.refresh()
      } else {
        showToast(res.error || 'Gagal menghapus catatan')
      }
    } catch {
      showToast('Gagal menghapus catatan')
    } finally {
      setIsDeletingTx(false)
    }
  }

  const openTransferModal = () => {
    if (walletsWithBalance.length < 2) {
      showToast('Minimal perlu 2 dompet untuk transfer')
      return
    }
    setTransferFrom(walletsWithBalance[0].nama)
    setTransferTo(walletsWithBalance[1].nama)
    setTransferAmount('250000')
    setTransferNote('')
    setIsTransferOpen(true)
  }

  const handleSubmitTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(transferAmount)
    if (!transferFrom || !transferTo || transferFrom === transferTo) {
      showToast('Pilih 2 dompet yang berbeda')
      return
    }
    if (!amt || amt <= 0) {
      showToast('Nominal transfer harus lebih dari 0')
      return
    }

    setIsTransferring(true)
    const today = new Date().toISOString().split('T')[0]

    if (isDemo) {
      const source = walletsWithBalance.find((w) => w.nama === transferFrom)
      if (source && (source.saldo_terkini ?? 0) < amt) {
        showToast(`Saldo ${transferFrom} tidak mencukupi`)
        setIsTransferring(false)
        return
      }
      const noteText = transferNote.trim() ? ` (${transferNote.trim()})` : ''
      const outTx: Transaction = {
        id: Date.now(),
        tanggal: today,
        kategori: 'Transfer Keluar',
        nominal: amt,
        tipe: 'Pengeluaran',
        dompet: transferFrom,
        deskripsi: `Transfer ke ${transferTo}${noteText}`,
      }
      const inTx: Transaction = {
        id: Date.now() + 1,
        tanggal: today,
        kategori: 'Transfer Masuk',
        nominal: amt,
        tipe: 'Pemasukan',
        dompet: transferTo,
        deskripsi: `Transfer dari ${transferFrom}${noteText}`,
      }
      setTransactions((prev) => [inTx, outTx, ...prev])
      setIsTransferOpen(false)
      setIsTransferring(false)
      showToast(`Transfer ${formatRp(amt)} ke ${transferTo} berhasil`)
      return
    }

    try {
      const res = await transferWalletAction({
        fromWalletName: transferFrom,
        toWalletName: transferTo,
        nominal: amt,
        catatan: transferNote.trim() || undefined,
      })
      if (res.success) {
        const noteText = transferNote.trim() ? ` (${transferNote.trim()})` : ''
        setTransactions((prev) => [
          {
            id: Date.now() + 1,
            tanggal: today,
            kategori: 'Transfer Masuk',
            nominal: amt,
            tipe: 'Pemasukan',
            dompet: transferTo,
            deskripsi: `Transfer dari ${transferFrom}${noteText}`,
          },
          {
            id: Date.now(),
            tanggal: today,
            kategori: 'Transfer Keluar',
            nominal: amt,
            tipe: 'Pengeluaran',
            dompet: transferFrom,
            deskripsi: `Transfer ke ${transferTo}${noteText}`,
          },
          ...prev,
        ])
        setIsTransferOpen(false)
        showToast(`Transfer ${formatRp(amt)} ke ${transferTo} berhasil`)
        router.refresh()
      } else {
        showToast(res.error || 'Gagal memproses transfer')
      }
    } catch {
      showToast('Terjadi gangguan saat memproses transfer')
    } finally {
      setIsTransferring(false)
    }
  }

  const currentMonthLabel = new Date().toLocaleDateString('id-ID', {
    month: 'short',
    year: 'numeric',
  })

  const displayName = userEmail ? userEmail.split('@')[0] : 'Pengguna'
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <AppLayout currentPath="/beranda" userEmail={userEmail} fullBleed>
      {/* BALANCED 1-SCREEN SINGLE-BACKGROUND SHELL */}
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 py-6 space-y-6">
        {/* UNIFIED TOP HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-display font-extrabold text-2xl tracking-tight text-[#0F1B2D] dark:text-[#F3FAF6]">
              dompi.
            </span>
            <span className="text-xs font-bold text-[#4A5B6B] dark:text-[#9BB4CC] border-l-2 border-[#0F1B2D]/20 dark:border-[#2A4766] pl-2.5">
              {currentMonthLabel}
            </span>
            {activeWallet && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2B544] border-2 border-[#0F1B2D] text-xs font-bold text-[#0F1B2D]">
                <span>Filter: {activeWallet.nama}</span>
                <button
                  type="button"
                  onClick={() => setSelectedWalletName('all')}
                  className="font-extrabold hover:opacity-70 cursor-pointer"
                  aria-label="Hapus filter dompet"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/transaksi?action=create"
              className="dompi-btn px-3.5 py-1.5 rounded-full bg-white dark:bg-[#12243A] text-xs font-bold text-[#0F1B2D] dark:text-[#F3FAF6] inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
              <span>Manual</span>
            </Link>

            <button
              type="button"
              onClick={openTransferModal}
              className="dompi-btn px-3.5 py-1.5 rounded-full bg-white dark:bg-[#12243A] text-[#0F1B2D] dark:text-[#F3FAF6] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 stroke-[2.4]" />
              <span>Transfer</span>
            </button>

            <ThemeToggle className="w-8 h-8" />

            <Link
              href="/pengaturan"
              className="flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] hover:bg-[#D9F3EA]/60 dark:hover:bg-[#16324F] transition-colors"
              title={userEmail || 'Pengaturan Akun'}
            >
              <span className="text-xs font-bold text-[#0F1B2D] dark:text-[#F3FAF6] max-w-[110px] truncate hidden sm:inline">
                {displayName}
              </span>
              <span className="w-7 h-7 rounded-full bg-[#16324F] text-[#F3FAF6] font-display font-extrabold text-xs flex items-center justify-center">
                {initials}
              </span>
            </Link>
          </div>
        </header>

        {/* MAIN 12-COL GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (7 cols): QUICK INPUT + TOP KATEGORI BOROS + 5 CATATAN TERAKHIR */}
          <div className="xl:col-span-7 space-y-5">
            {/* Greeting + Quick Journal Input */}
            <section className="space-y-3.5">
              <h1 className="font-display font-extrabold text-3xl sm:text-[34px] tracking-tight leading-tight text-[#0F1B2D] dark:text-[#F3FAF6]">
                Catat duit tanpa{' '}
                <span className="highlight-yellow dark:px-1.5 dark:rounded-lg">
                  drama.
                </span>
              </h1>

              <div className="dompi-hero-box p-4 sm:p-4.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submitQuickJournal(journalInput)
                  }}
                  className="flex items-center gap-3"
                >
                  <DompiMascot width={34} height={31} className="shrink-0 hidden sm:block" />
                  <input
                    type="text"
                    value={journalInput}
                    onChange={(e) => setJournalInput(e.target.value)}
                    disabled={isSubmittingJournal}
                    placeholder="Abis keluar duit buat apa barusan? (misal: kopi susu 28rb GoPay)"
                    className="flex-1 min-w-0 bg-transparent text-sm sm:text-base font-medium text-[#0F1B2D] dark:text-[#F3FAF6] placeholder:text-[#4A5B6B] dark:placeholder:text-[#9BB4CC] focus:outline-none py-1"
                    autoComplete="off"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingJournal || !journalInput.trim()}
                    className="dompi-btn w-10 h-10 rounded-full bg-[#34D3A5] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
                    aria-label="Catat ke jurnal"
                  >
                    {isSubmittingJournal ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#0F1B2D]" />
                    ) : (
                      <ArrowRight className="w-[17px] h-[17px] text-[#0F1B2D] stroke-[2.8]" />
                    )}
                  </button>
                </form>

                {replyBanner && (
                  <div className="mt-2.5 pt-2.5 border-t-[1.5px] border-dashed border-[#19A98A] flex items-center justify-between gap-3 text-xs animate-pop">
                    <div className="font-semibold text-[#0F1B2D] dark:text-[#F3FAF6]">
                      {replyBanner}
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyBanner(null)}
                      className="text-[#4A5B6B] dark:text-[#9BB4CC] hover:text-[#0F1B2D] dark:hover:text-white font-bold shrink-0 cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Examples */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#4A5B6B] dark:text-[#9BB4CC] font-semibold">
                  Coba ketik:
                </span>
                <button
                  type="button"
                  onClick={() => submitQuickJournal('Kopi susu 28rb GoPay')}
                  className="px-3 py-1 rounded-full bg-white dark:bg-[#12243A] border border-[#0F1B2D]/40 dark:border-[#2A4766] font-semibold text-[#0F1B2D] dark:text-[#F3FAF6] hover:bg-[#F2B544] hover:text-[#0F1B2D] hover:border-[#0F1B2D] transition-colors cursor-pointer"
                >
                  Kopi susu 28rb GoPay
                </button>
                <button
                  type="button"
                  onClick={() => submitQuickJournal('Bensin 40rb Cash')}
                  className="px-3 py-1 rounded-full bg-white dark:bg-[#12243A] border border-[#0F1B2D]/40 dark:border-[#2A4766] font-semibold text-[#0F1B2D] dark:text-[#F3FAF6] hover:bg-[#F2B544] hover:text-[#0F1B2D] hover:border-[#0F1B2D] transition-colors cursor-pointer"
                >
                  Bensin 40rb Cash
                </button>
                <button
                  type="button"
                  onClick={() => submitQuickJournal('Bonus proyek 500rb Rekening Utama')}
                  className="px-3 py-1 rounded-full bg-white dark:bg-[#12243A] border border-[#0F1B2D]/40 dark:border-[#2A4766] font-semibold text-[#0F1B2D] dark:text-[#F3FAF6] hover:bg-[#D9F3EA] hover:text-[#0F1B2D] hover:border-[#0F1B2D] transition-colors cursor-pointer"
                >
                  Bonus proyek 500rb
                </button>
              </div>
            </section>

            {/* WIDGET 1: TOP KATEGORI PENGELUARAN (30 HARI) */}
            <section className="dompi-card p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F1B2D] dark:text-[#F3FAF6]">
                    Pos Pengeluaran Terbesar
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D9F3EA] text-[#0F1B2D] border border-[#0F1B2D]">
                    30 hari
                  </span>
                </div>
                <Link
                  href={isDemo ? '/demo/laporan' : '/laporan'}
                  className="text-xs font-display font-bold text-[#0E7C66] dark:text-[#34D3A5] hover:underline"
                >
                  Detail laporan →
                </Link>
              </div>

              {topCategories.length === 0 ? (
                <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] py-2 font-medium">
                  Belum ada pengeluaran di 30 hari terakhir. Ketik catatan pertamamu di atas!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {topCategories.map((cat, idx) => (
                    <div key={cat.kategori} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold truncate text-[#0F1B2D] dark:text-[#F3FAF6]">
                          {cat.kategori}
                        </span>
                        <span className="font-display font-extrabold whitespace-nowrap tabular-nums">
                          {formatCompactRp(cat.nominal)}{' '}
                          <span className="text-[10.5px] text-[#4A5B6B] dark:text-[#9BB4CC] font-bold">
                            ({cat.pct}%)
                          </span>
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-[#F3FAF6] dark:bg-[#0B1522] border border-[#0F1B2D] overflow-hidden">
                        <div
                          className={`h-full border-r border-[#0F1B2D] ${CATEGORY_BAR_COLORS[idx % CATEGORY_BAR_COLORS.length]}`}
                          style={{ width: `${Math.min(100, Math.max(8, cat.pct))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* WIDGET 2: 5 CATATAN TERAKHIR */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC]">
                  5 Catatan Terakhir
                </span>
                <Link
                  href="/transaksi"
                  className="text-xs font-display font-extrabold text-[#0E7C66] dark:text-[#34D3A5] hover:underline"
                >
                  Lihat semua riwayat →
                </Link>
              </div>

              {recentTransactions.length === 0 ? (
                <div className="dompi-card p-6 text-center text-xs text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
                  Belum ada catatan transaksi.
                </div>
              ) : (
                <div className="receipt-group">
                  {recentTransactions.map((tx) => {
                    const isIncome = tx.tipe === 'Pemasukan'
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        className="receipt-row w-full px-4 py-3 flex items-center justify-between gap-3 text-left focus:outline-none cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-xl border-2 border-[#0F1B2D] flex items-center justify-center shrink-0 ${
                              isIncome ? 'bg-[#D9F3EA]' : 'bg-[#FFE8E6]'
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="w-4 h-4 text-[#0F1B2D] stroke-[2.6]" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4 text-[#0F1B2D] stroke-[2.6]" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#0F1B2D] dark:text-[#F3FAF6] truncate">
                              {tx.deskripsi}
                            </div>
                            <div className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] font-medium truncate">
                              {tx.kategori} · {tx.dompet || 'Cash'} · {formatReceiptDateLabel(tx.tanggal)}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`font-display font-extrabold text-sm sm:text-base whitespace-nowrap shrink-0 tabular-nums ${
                            isIncome
                              ? 'text-[#0E7C66] dark:text-[#34D3A5]'
                              : 'text-[#0F1B2D] dark:text-[#F3FAF6]'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatRp(Number(tx.nominal))}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN (5 cols): INTEGRATED SALDO+WALLETS CARD & HIGHLIGHTED AVERAGES CARD */}
          <aside className="xl:col-span-5 space-y-5">
            {/* 1. INTEGRATED HERO NAVY CARD: SALDO + 2-COL KANTONG DOMPET */}
            <div className="rounded-[26px] bg-[#16324F] text-[#F3FAF6] border-2 border-[#0F1B2D] p-6 shadow-[5px_5px_0_#0F1B2D] relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#19A98A]/25 pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#D9F3EA]/80">
                    {activeWallet
                      ? `${activeWallet.nama} · ${activeWallet.tipe}`
                      : 'Total Saldo Gabungan'}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-[#D9F3EA] border border-white/15">
                    Arus 30 Hari
                  </span>
                </div>

                <div className="font-display font-extrabold text-3xl sm:text-[38px] tracking-tight leading-none mt-2 tabular-nums">
                  {formatRp(
                    activeWallet
                      ? activeWallet.saldo_terkini ?? activeWallet.saldo_awal
                      : totalSaldoTerkini
                  )}
                </div>

                <div className="mt-5 pt-3.5 border-t border-white/15 grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[11px] text-[#D9F3EA]/70 font-semibold">Masuk</div>
                    <div className="font-display font-bold text-sm sm:text-base text-[#34D3A5] mt-0.5">
                      +{formatCompactRp(flow30Income)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#D9F3EA]/70 font-semibold">Keluar</div>
                    <div className="font-display font-bold text-sm sm:text-base text-[#FFE8E6] mt-0.5">
                      -{formatCompactRp(flow30Expense)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#D9F3EA]/70 font-semibold">Surplus</div>
                    <div className="font-display font-bold text-sm sm:text-base text-[#F2B544] mt-0.5">
                      {flow30Surplus >= 0 ? '+' : '-'}
                      {formatCompactRp(flow30Surplus)}
                    </div>
                  </div>
                </div>

                {/* Integrated 2-col Kantong Dompet inside same card */}
                <div className="mt-5 pt-4 border-t border-white/15 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D9F3EA]/90">
                      Kantong Dompet
                    </span>
                    <span className="text-[11px] font-medium text-[#D9F3EA]/65">
                      Klik untuk filter
                    </span>
                  </div>

                  {walletsWithBalance.length === 0 ? (
                    <Link
                      href="/dompet"
                      className="block p-3 rounded-2xl bg-white/10 border border-white/15 text-center text-xs font-bold text-[#F3FAF6] hover:bg-white/15 transition-colors"
                    >
                      Belum ada dompet. Klik untuk tambah →
                    </Link>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[220px] overflow-y-auto pr-0.5 chat-scroll">
                      {walletsWithBalance.map((w, idx) => {
                        const isActive =
                          selectedWalletName.toLowerCase() === w.nama.toLowerCase()
                        const dotColor = WALLET_DOT_COLORS[idx % WALLET_DOT_COLORS.length]
                        return (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() =>
                              setSelectedWalletName((prev) =>
                                prev.toLowerCase() === w.nama.toLowerCase() ? 'all' : w.nama
                              )
                            }
                            className={`px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                              isActive
                                ? 'bg-[#34D3A5] text-[#0F1B2D] border-[#0F1B2D] shadow-[2px_2px_0_#0F1B2D]'
                                : 'bg-white/8 hover:bg-white/15 text-[#F3FAF6] border-white/15'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-[#0F1B2D] shrink-0"
                                style={{ background: dotColor }}
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-xs truncate">{w.nama}</div>
                                <div
                                  className={`text-[10px] truncate ${
                                    isActive ? 'text-[#0F1B2D]/75' : 'text-[#D9F3EA]/65'
                                  }`}
                                >
                                  {w.tipe}
                                </div>
                              </div>
                            </div>
                            <span className="font-display font-extrabold text-xs whitespace-nowrap tabular-nums">
                              {formatCompactRp(w.saldo_terkini ?? w.saldo_awal)}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. HIGHLIGHTED RATA-RATA PENGELUARAN & STATUS ARUS SALDO CARD (COIN) */}
            <div className="rounded-[26px] bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D] p-5 shadow-[5px_5px_0_#0F1B2D] space-y-3.5">
              {/* Top Label + Status Badge */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#0F1B2D]/85">
                  Rata-rata Pengeluaran
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-[#0F1B2D] text-[10.5px] font-display font-extrabold ${flowStatus.badgeBg}`}
                >
                  {flowStatus.tone === 'danger' && <TrendingDown className="w-3 h-3 stroke-[2.8]" />}
                  {flowStatus.tone === 'warn' && <AlertTriangle className="w-3 h-3 stroke-[2.8]" />}
                  {(flowStatus.tone === 'good' || flowStatus.tone === 'great') && (
                    <ShieldCheck className="w-3 h-3 stroke-[2.8]" />
                  )}
                  {flowStatus.tone === 'neutral' && <Sparkles className="w-3 h-3 stroke-[2.8]" />}
                  <span>{flowStatus.badge}</span>
                </span>
              </div>

              {/* Highlighted 2-Column Averages */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white border-2 border-[#0F1B2D] shadow-[2px_2px_0_#0F1B2D]">
                  <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-[#4A5B6B]">
                    <span>Per Bulan</span>
                    <TrendingUp className="w-3.5 h-3.5 text-[#0E7C66] stroke-[2.5]" />
                  </div>
                  <div className="font-display font-extrabold text-lg sm:text-xl text-[#0F1B2D] mt-1 tabular-nums">
                    {formatRp(monthlyAvgExpense)}
                  </div>
                  <div className="text-[10.5px] text-[#4A5B6B] font-medium mt-0.5">
                    Rata-rata bulanan
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border-2 border-[#0F1B2D] shadow-[2px_2px_0_#0F1B2D]">
                  <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-[#4A5B6B]">
                    <span>Per Hari</span>
                    <TrendingDown className="w-3.5 h-3.5 text-[#FF7A70] stroke-[2.5]" />
                  </div>
                  <div className="font-display font-extrabold text-lg sm:text-xl text-[#0F1B2D] mt-1 tabular-nums">
                    {formatRp(dailyAvgExpense)}
                  </div>
                  <div className="text-[10.5px] text-[#4A5B6B] font-medium mt-0.5">
                    30 hari terakhir
                  </div>
                </div>
              </div>

              {/* Status Explanation + Report Link */}
              <div className="pt-2.5 border-t border-[#0F1B2D]/20 flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-[#0F1B2D]/90 leading-snug">
                  {flowStatus.headline}
                </span>
                <Link
                  href={isDemo ? '/demo/laporan' : '/laporan'}
                  className="font-display font-extrabold text-[#0F1B2D] underline underline-offset-2 hover:opacity-75 whitespace-nowrap shrink-0"
                >
                  Laporan →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* DETAIL STRUK MODAL */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1B2D]/50 p-4 backdrop-blur-xs"
          onClick={() => !isDeletingTx && setSelectedTx(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] shadow-[6px_6px_0_#0F1B2D] overflow-hidden animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 bg-[#D9F3EA] dark:bg-[#16324F] border-b-2 border-[#0F1B2D]">
              <h3 className="font-display font-extrabold text-xl text-[#0F1B2D] dark:text-[#F3FAF6]">
                Detail Struk
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                disabled={isDeletingTx}
                className="w-8 h-8 rounded-full bg-white border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center font-bold text-sm hover:bg-[#F2B544] cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-4 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-[1.5px] border-dashed border-[#19A98A] space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#4A5B6B] dark:text-[#9BB4CC]">Catatan</span>
                  <strong className="text-right">{selectedTx.deskripsi}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#4A5B6B] dark:text-[#9BB4CC]">Nominal</span>
                  <strong className="font-display text-base">
                    {selectedTx.tipe === 'Pemasukan' ? '+' : '-'}
                    {formatRp(Number(selectedTx.nominal))}
                  </strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#4A5B6B] dark:text-[#9BB4CC]">Dompet</span>
                  <strong>{selectedTx.dompet || 'Cash'}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#4A5B6B] dark:text-[#9BB4CC]">Kategori</span>
                  <strong>{selectedTx.kategori}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#4A5B6B] dark:text-[#9BB4CC]">Tanggal</span>
                  <strong>{formatReceiptDateLabel(selectedTx.tanggal)}</strong>
                </div>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleDeleteSelectedTx}
                  disabled={isDeletingTx}
                  className="dompi-btn flex-1 py-2.5 rounded-2xl bg-[#FFE8E6] font-bold text-sm text-[#0F1B2D] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isDeletingTx ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 stroke-[2.3]" />
                  )}
                  <span>Hapus Catatan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTx(null)}
                  disabled={isDeletingTx}
                  className="dompi-btn flex-1 py-2.5 rounded-2xl bg-[#34D3A5] font-bold text-sm text-[#0F1B2D] cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRANSFER ANTAR DOMPET MODAL */}
      {isTransferOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1B2D]/50 p-4 backdrop-blur-xs"
          onClick={() => !isTransferring && setIsTransferOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] shadow-[6px_6px_0_#0F1B2D] overflow-hidden animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 bg-[#D9F3EA] dark:bg-[#16324F] border-b-2 border-[#0F1B2D]">
              <h3 className="font-display font-extrabold text-xl text-[#0F1B2D] dark:text-[#F3FAF6]">
                Transfer Antar Dompet
              </h3>
              <button
                type="button"
                onClick={() => setIsTransferOpen(false)}
                disabled={isTransferring}
                className="w-8 h-8 rounded-full bg-white border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center font-bold text-sm hover:bg-[#F2B544] cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
            <form onSubmit={handleSubmitTransfer} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Dari Dompet</label>
                <select
                  value={transferFrom}
                  onChange={(e) => setTransferFrom(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-sm font-bold"
                >
                  {walletsWithBalance.map((w) => (
                    <option key={w.id} value={w.nama}>
                      {w.nama} ({formatRp(w.saldo_terkini ?? w.saldo_awal)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Ke Dompet</label>
                <select
                  value={transferTo}
                  onChange={(e) => setTransferTo(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-sm font-bold"
                >
                  {walletsWithBalance.map((w) => (
                    <option key={w.id} value={w.nama}>
                      {w.nama} ({formatRp(w.saldo_terkini ?? w.saldo_awal)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Nominal Transfer (Rp)</label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Catatan (Opsional)</label>
                <input
                  type="text"
                  placeholder="Misal: Tarik tunai ATM"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-sm font-medium"
                />
              </div>
              <button
                type="submit"
                disabled={isTransferring}
                className="dompi-btn w-full py-3 rounded-2xl bg-[#F2B544] font-display font-extrabold text-base text-[#0F1B2D] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isTransferring && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Pindahkan Saldo</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#F2B544] text-[#0F1B2D] border-2 border-[#0F1B2D] font-bold text-sm shadow-[4px_4px_0_#0F1B2D] animate-pop">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}
    </AppLayout>
  )
}
