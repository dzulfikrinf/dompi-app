'use client'

import React, { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/app-layout'
import {
  Wallet,
  CreditCard,
  Plus,
  Edit2,
  Trash2,
  Building2,
  Smartphone,
  TrendingUp,
  Banknote,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank,
  ArrowLeftRight,
} from 'lucide-react'
import {
  WalletRecord,
  WALLET_TYPES,
  calculateWalletBalances,
} from '@/lib/types/wallet'
import {
  createWalletAction,
  updateWalletAction,
  deleteWalletAction,
  transferWalletAction,
} from './actions'

type TransactionMini = {
  tipe: 'Pengeluaran' | 'Pemasukan' | string
  dompet?: string
  nominal: number
  deleted_at?: string | null
}

type DompetClientProps = {
  initialWallets: WalletRecord[]
  transactions: TransactionMini[]
  userEmail?: string
}

const CARD_BG_PALETTE = ['#16324F', '#0E7C66', '#1F3A5F', '#2C3E50']

const formatRupiah = (angka: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(angka)
}

function getWalletIcon(tipe: string) {
  const lower = tipe.toLowerCase()
  if (lower.includes('bank') || lower.includes('rekening')) {
    return <Building2 className="w-5 h-5 text-[#0F1B2D] stroke-[2.5]" />
  }
  if (
    lower.includes('digital') ||
    lower.includes('e-wallet') ||
    lower.includes('gopay') ||
    lower.includes('ovo')
  ) {
    return <Smartphone className="w-5 h-5 text-[#0F1B2D] stroke-[2.5]" />
  }
  if (lower.includes('investasi') || lower.includes('reksa') || lower.includes('saham')) {
    return <TrendingUp className="w-5 h-5 text-[#0F1B2D] stroke-[2.5]" />
  }
  if (lower.includes('fisik') || lower.includes('tunai') || lower.includes('cash')) {
    return <Banknote className="w-5 h-5 text-[#0F1B2D] stroke-[2.5]" />
  }
  if (lower.includes('kredit')) {
    return <CreditCard className="w-5 h-5 text-[#0F1B2D] stroke-[2.5]" />
  }
  return <Wallet className="w-5 h-5 text-[#0F1B2D] stroke-[2.5]" />
}

export default function DompetClient({
  initialWallets,
  transactions,
  userEmail,
}: DompetClientProps) {
  const router = useRouter()
  const [wallets, setWallets] = useState<WalletRecord[]>(initialWallets)

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingWallet, setEditingWallet] = useState<WalletRecord | null>(null)
  const [deletingWallet, setDeletingWallet] = useState<WalletRecord | null>(null)

  // Transfer Modal State
  const [isTransferOpen, setIsTransferOpen] = useState(false)
  const [transferFrom, setTransferFrom] = useState('')
  const [transferTo, setTransferTo] = useState('')
  const [transferAmount, setTransferAmount] = useState('250000')
  const [transferNote, setTransferNote] = useState('')
  const [isTransferring, setIsTransferring] = useState(false)

  // Form State
  const [formNama, setFormNama] = useState('')
  const [formTipe, setFormTipe] = useState<string>(WALLET_TYPES[0])
  const [formSaldoAwal, setFormSaldoAwal] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Feedback Toast
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message })
    setTimeout(() => {
      setFeedback(null)
    }, 4000)
  }

  const {
    walletsWithBalance,
    totalSaldoAwal,
    totalSaldoTerkini,
    totalPemasukan,
    totalPengeluaran,
  } = useMemo(() => {
    return calculateWalletBalances(wallets, transactions)
  }, [wallets, transactions])

  const handleOpenCreateModal = () => {
    setEditingWallet(null)
    setFormNama('')
    setFormTipe(WALLET_TYPES[0])
    setFormSaldoAwal('0')
    setFormError(null)
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (wallet: WalletRecord) => {
    setEditingWallet(wallet)
    setFormNama(wallet.nama)
    setFormTipe(wallet.tipe)
    setFormSaldoAwal(String(wallet.saldo_awal))
    setFormError(null)
    setIsModalOpen(true)
  }

  const handleOpenTransferModal = () => {
    if (walletsWithBalance.length < 2) {
      showFeedback('error', 'Minimal diperlukan 2 dompet untuk melakukan transfer saldo.')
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
      showFeedback('error', 'Pilih 2 dompet yang berbeda.')
      return
    }
    if (!amt || amt <= 0) {
      showFeedback('error', 'Nominal transfer harus lebih dari 0.')
      return
    }

    setIsTransferring(true)
    try {
      const res = await transferWalletAction({
        fromWalletName: transferFrom,
        toWalletName: transferTo,
        nominal: amt,
        catatan: transferNote.trim() || undefined,
      })
      if (res.success) {
        setIsTransferOpen(false)
        showFeedback('success', `Transfer ${formatRupiah(amt)} ke ${transferTo} berhasil!`)
        router.refresh()
      } else {
        showFeedback('error', res.error || 'Gagal memproses transfer saldo.')
      }
    } catch {
      showFeedback('error', 'Terjadi kesalahan saat memproses transfer.')
    } finally {
      setIsTransferring(false)
    }
  }

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const cleanNama = formNama.trim()
    if (!cleanNama) {
      setFormError('Nama dompet wajib diisi.')
      return
    }

    const cleanSaldo = Number(formSaldoAwal.replace(/[^0-9.-]+/g, ''))
    if (isNaN(cleanSaldo)) {
      setFormError('Saldo awal harus berupa angka valid.')
      return
    }

    setIsSubmitting(true)

    try {
      if (editingWallet) {
        const res = await updateWalletAction(editingWallet.id, {
          nama: cleanNama,
          tipe: formTipe,
          saldo_awal: cleanSaldo,
        })

        if (!res.success || !res.data) {
          setFormError(res.error || 'Gagal memperbarui dompet.')
          setIsSubmitting(false)
          return
        }

        const updated = res.data
        setWallets((prev) => prev.map((w) => (w.id === updated.id ? updated : w)))
        showFeedback('success', `Dompet "${updated.nama}" berhasil diperbarui!`)
      } else {
        const res = await createWalletAction({
          nama: cleanNama,
          tipe: formTipe,
          saldo_awal: cleanSaldo,
        })

        if (!res.success || !res.data) {
          setFormError(res.error || 'Gagal membuat dompet baru.')
          setIsSubmitting(false)
          return
        }

        const created = res.data
        setWallets((prev) => [...prev, created])
        showFeedback('success', `Dompet "${created.nama}" berhasil ditambahkan!`)
      }

      setIsModalOpen(false)
      router.refresh()
    } catch (err) {
      console.error(err)
      setFormError('Terjadi kesalahan jaringan saat menyimpan dompet.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingWallet) return

    setIsSubmitting(true)
    try {
      const res = await deleteWalletAction(deletingWallet.id)
      if (!res.success) {
        showFeedback('error', res.error || 'Gagal menghapus dompet.')
      } else {
        setWallets((prev) => prev.filter((w) => w.id !== deletingWallet.id))
        showFeedback('success', `Dompet "${deletingWallet.nama}" telah dihapus.`)
        router.refresh()
      }
    } catch (err) {
      console.error(err)
      showFeedback('error', 'Terjadi kesalahan sistem saat menghapus dompet.')
    } finally {
      setIsSubmitting(false)
      setDeletingWallet(null)
    }
  }

  return (
    <AppLayout currentPath="/dompet" userEmail={userEmail}>
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 animate-fade-in-up">
        {/* Global Feedback Banner */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl flex items-center justify-between border-2 border-[#0F1B2D] shadow-brutal transition-all ${
              feedback.type === 'success'
                ? 'bg-[#34D3A5] text-[#0F1B2D]'
                : 'bg-[#FFE8E6] text-[#0F1B2D]'
            }`}
          >
            <div className="flex items-center gap-3">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 stroke-[2.5]" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 stroke-[2.5]" />
              )}
              <p className="text-xs sm:text-sm font-display font-bold">{feedback.message}</p>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="p-1 rounded-lg hover:bg-black/10 transition cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        )}

        {/* Header & Quick Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-[#0F1B2D] dark:border-[#2A4766]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-[#0F1B2D] dark:text-[#F3FAF6]">
              Dompet Kamu
            </h1>
            <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5 font-medium">
              Kelola saldo di masing-masing kantong dompet, bank, dan e-wallet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenTransferModal}
              className="dompi-btn flex items-center justify-center gap-1.5 bg-[#F2B544] hover:bg-[#e5a835] text-[#0F1B2D] font-display font-bold py-2.5 px-4 rounded-full cursor-pointer text-xs sm:text-sm"
            >
              <ArrowLeftRight className="w-4 h-4 stroke-[2.5]" />
              <span>Transfer Antar Dompet</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="dompi-btn flex items-center justify-center gap-1.5 bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] font-display font-extrabold py-2.5 px-4 rounded-full cursor-pointer text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Tambah Dompet</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="dompi-card p-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-display font-bold uppercase tracking-wider text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC]">
                Total Saldo Terkini
              </span>
              <PiggyBank className="w-5 h-5 text-[#16324F] dark:text-[#34D3A5] stroke-[2.4]" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-display tabular-nums text-[#0F1B2D] dark:text-[#F3FAF6] truncate">
              {formatRupiah(totalSaldoTerkini)}
            </div>
            <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
              Saldo awal + seluruh mutasi aktif
            </p>
          </div>

          <div className="dompi-card p-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-display font-bold uppercase tracking-wider text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC]">
                Total Saldo Awal
              </span>
              <Wallet className="w-5 h-5 text-[#16324F] dark:text-[#F2B544] stroke-[2.4]" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-display tabular-nums text-[#0F1B2D] dark:text-[#F3FAF6] truncate">
              {formatRupiah(totalSaldoAwal)}
            </div>
            <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
              Akumulasi modal pembukuan awal
            </p>
          </div>

          <div className="dompi-card p-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-display font-bold uppercase tracking-wider text-[11px] text-[#0E7C66] dark:text-[#34D3A5]">
                Total Pemasukan
              </span>
              <ArrowDownRight className="w-5 h-5 text-[#19A98A] stroke-[3]" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-display tabular-nums text-[#0E7C66] dark:text-[#34D3A5] truncate">
              {formatRupiah(totalPemasukan)}
            </div>
            <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
              Total dana masuk ke seluruh dompet
            </p>
          </div>

          <div className="dompi-card p-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-display font-bold uppercase tracking-wider text-[11px] text-[#0F1B2D] dark:text-[#FF7A70]">
                Total Pengeluaran
              </span>
              <ArrowUpRight className="w-5 h-5 text-[#FF7A70] stroke-[3]" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-display tabular-nums text-[#FF7A70] truncate">
              {formatRupiah(totalPengeluaran)}
            </div>
            <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
              Total dana keluar dari dompet
            </p>
          </div>
        </div>

        {/* Wallet Cards Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold font-display text-[#0F1B2D] dark:text-[#F3FAF6] flex items-center gap-2">
              <span>Daftar Kantong Dompet</span>
              <span className="text-[11px] font-extrabold font-display bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] px-2.5 py-0.5 rounded-full">
                {walletsWithBalance.length} Dompet
              </span>
            </h2>
          </div>

          {walletsWithBalance.length === 0 ? (
            <div className="dompi-card p-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#34D3A5] border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center mx-auto shadow-brutal-sm">
                <Wallet className="w-7 h-7 stroke-[2.5]" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold font-display">
                  Belum Ada Dompet Tercatat
                </h3>
                <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] max-w-sm mx-auto font-medium">
                  Tambahkan dompet pertamamu seperti BCA, GoPay, Bibit, atau Cash untuk mulai mencatat.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="dompi-btn inline-flex items-center gap-1.5 bg-[#34D3A5] text-[#0F1B2D] font-display font-extrabold py-2.5 px-4 rounded-full text-xs cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Tambah Dompet Sekarang</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {walletsWithBalance.map((wallet, idx) => {
                const cardBg = CARD_BG_PALETTE[idx % CARD_BG_PALETTE.length]
                return (
                  <div
                    key={wallet.id}
                    className="rounded-[22px] text-[#F3FAF6] border-2 border-[#0F1B2D] p-5 shadow-[4px_4px_0_#0F1B2D] flex flex-col justify-between min-h-[188px] group transition-transform hover:-translate-y-0.5"
                    style={{ background: cardBg }}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#D9F3EA] border-2 border-[#0F1B2D] flex items-center justify-center shrink-0">
                            {getWalletIcon(wallet.tipe)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-lg font-extrabold font-display leading-tight truncate">
                              {wallet.nama}
                            </h3>
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] text-[10px] font-extrabold uppercase mt-1">
                              {wallet.tipe}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 opacity-95 sm:opacity-0 group-hover:opacity-100 transition">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(wallet)}
                            title="Edit Dompet"
                            className="p-1.5 rounded-lg text-[#0F1B2D] bg-white border-2 border-[#0F1B2D] shadow-brutal-sm hover:bg-[#D9F3EA] transition cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingWallet(wallet)}
                            title="Hapus Dompet"
                            className="p-1.5 rounded-lg text-[#0F1B2D] bg-[#FFE8E6] border-2 border-[#0F1B2D] shadow-brutal-sm hover:bg-[#FF7A70] transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-0.5 mb-3">
                        <span className="text-[11px] font-display font-semibold uppercase tracking-wider text-[#D9F3EA]/75">
                          Saldo Terkini
                        </span>
                        <p className="text-2xl sm:text-[26px] font-extrabold font-display tabular-nums tracking-tight">
                          {formatRupiah(wallet.saldo_terkini ?? wallet.saldo_awal)}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/15 space-y-1 text-[11px] font-mono">
                      <div className="flex justify-between text-[#D9F3EA]/75">
                        <span className="font-sans">Saldo Awal:</span>
                        <span className="font-bold text-white tabular-nums">
                          {formatRupiah(wallet.saldo_awal)}
                        </span>
                      </div>
                      <div className="flex justify-between tabular-nums font-bold">
                        <span className="text-[#34D3A5] flex items-center gap-0.5">
                          <ArrowDownRight className="w-3 h-3 stroke-[3]" />+
                          {formatRupiah(wallet.total_masuk || 0)}
                        </span>
                        <span className="text-[#FFE8E6] flex items-center gap-0.5">
                          <ArrowUpRight className="w-3 h-3 stroke-[3]" />-
                          {formatRupiah(wallet.total_keluar || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT DOMPET */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B2D]/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] w-full max-w-md overflow-hidden shadow-[6px_6px_0_#0F1B2D] text-[#0F1B2D] dark:text-[#F3FAF6] animate-pop">
            <div className="px-5 py-4 bg-[#D9F3EA] dark:bg-[#16324F] border-b-2 border-[#0F1B2D] flex items-center justify-between">
              <h3 className="text-lg font-extrabold font-display tracking-tight">
                {editingWallet ? 'Edit Dompet' : 'Tambah Dompet Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center hover:bg-[#F2B544] transition cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-[#FFE8E6] border-2 border-[#0F1B2D] text-[#0F1B2D] text-xs font-bold font-display flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-display font-bold uppercase tracking-wider">
                  Nama Dompet / Rekening
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bank BCA, GoPay, Cash"
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#34D3A5]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-display font-bold uppercase tracking-wider">
                  Tipe Dompet
                </label>
                <select
                  value={formTipe}
                  onChange={(e) => setFormTipe(e.target.value)}
                  className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3 py-2.5 text-xs font-display font-bold cursor-pointer"
                >
                  {WALLET_TYPES.map((tipe) => (
                    <option key={tipe} value={tipe}>
                      {tipe}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-display font-bold uppercase tracking-wider">
                  Saldo Awal (Rp)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5B6B] text-xs font-display font-extrabold">
                    Rp
                  </span>
                  <input
                    type="number"
                    step="1"
                    placeholder="0"
                    value={formSaldoAwal}
                    onChange={(e) => setFormSaldoAwal(e.target.value)}
                    className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm font-display font-bold focus:outline-none focus:ring-2 focus:ring-[#34D3A5] tabular-nums"
                  />
                </div>
                <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
                  Saldo pembukuan awal sebelum ada catatan transaksi mutasi baru.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-dashed border-[#19A98A]/40">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="dompi-btn px-4 py-2.5 rounded-2xl text-xs font-display font-bold bg-white dark:bg-[#16324F] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="dompi-btn flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs font-display font-extrabold bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingWallet ? 'Simpan Perubahan' : 'Buat Dompet'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TRANSFER ANTAR DOMPET */}
      {isTransferOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B2D]/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] w-full max-w-md overflow-hidden shadow-[6px_6px_0_#0F1B2D] text-[#0F1B2D] dark:text-[#F3FAF6] animate-pop">
            <div className="px-5 py-4 bg-[#D9F3EA] dark:bg-[#16324F] border-b-2 border-[#0F1B2D] flex items-center justify-between">
              <h3 className="text-lg font-extrabold font-display tracking-tight">
                Transfer Antar Dompet
              </h3>
              <button
                type="button"
                onClick={() => setIsTransferOpen(false)}
                disabled={isTransferring}
                className="w-8 h-8 rounded-full bg-white border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center hover:bg-[#F2B544] transition cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
            <form onSubmit={handleSubmitTransfer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Dari Dompet</label>
                <select
                  value={transferFrom}
                  onChange={(e) => setTransferFrom(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-sm font-bold"
                >
                  {walletsWithBalance.map((w) => (
                    <option key={w.id} value={w.nama}>
                      {w.nama} ({formatRupiah(w.saldo_terkini ?? w.saldo_awal)})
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
                      {w.nama} ({formatRupiah(w.saldo_terkini ?? w.saldo_awal)})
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

      {/* MODAL KONFIRMASI HAPUS DOMPET */}
      {deletingWallet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B2D]/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] w-full max-w-sm overflow-hidden shadow-[6px_6px_0_#0F1B2D] p-6 text-center space-y-4 text-[#0F1B2D] dark:text-[#F3FAF6] animate-pop">
            <div className="w-12 h-12 rounded-2xl bg-[#FFE8E6] border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center mx-auto shadow-brutal-sm">
              <Trash2 className="w-6 h-6 stroke-[2.5]" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-extrabold font-display">Hapus Dompet Ini?</h3>
              <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
                Apakah kamu yakin ingin menghapus dompet{' '}
                <strong className="font-bold text-[#0F1B2D] dark:text-white">
                  &ldquo;{deletingWallet.nama}&rdquo;
                </strong>
                ?
              </p>
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-3 border-t border-dashed border-[#19A98A]/40">
              <button
                type="button"
                onClick={() => setDeletingWallet(null)}
                disabled={isSubmitting}
                className="dompi-btn flex-1 px-4 py-2.5 rounded-2xl text-xs font-display font-bold bg-[#F3FAF6] dark:bg-[#16324F] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="dompi-btn flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-display font-extrabold bg-[#FF7A70] text-[#0F1B2D] disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
