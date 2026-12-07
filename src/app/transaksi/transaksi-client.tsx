"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import AppLayout from "@/components/layout/app-layout"
import {
  Search,
  Plus,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  createTransactionAction,
  updateTransactionAction,
  deleteTransactionAction,
  TransactionInput,
} from "./actions"

export type Transaction = {
  id: number
  tanggal: string
  kategori: string
  nominal: number
  tipe: "Pengeluaran" | "Pemasukan"
  dompet?: string
  deskripsi: string
  user_id?: string
}

export type WalletItem = {
  id: number
  nama: string
  tipe: string
}

type PeriodFilter = "7d" | "30d" | "90d" | "365d" | "all"

const PERIOD_OPTIONS: Array<{ value: PeriodFilter; label: string; days: number | null }> = [
  { value: "7d", label: "7 Hari", days: 7 },
  { value: "30d", label: "1 Bulan", days: 30 },
  { value: "90d", label: "3 Bulan", days: 90 },
  { value: "365d", label: "1 Tahun", days: 365 },
  { value: "all", label: "Semua", days: null },
]

function getCutoffIsoDate(days: number): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - (days - 1))
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

const CATEGORY_SUGGESTIONS = [
  "Makanan & Minuman",
  "Transportasi",
  "Belanja & Kebutuhan",
  "Tagihan & Langganan",
  "Kesehatan",
  "Hiburan",
  "Pendidikan",
  "Gaji",
  "Freelance",
  "Investasi",
  "Lain-lain",
]

export default function TransaksiClient({
  initialTransactions,
  wallets,
  userEmail,
}: {
  initialTransactions: Transaction[]
  wallets: WalletItem[]
  userEmail?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)

  const [searchQuery, setSearchQuery] = useState("")
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("30d")
  const [filterTipe, setFilterTipe] = useState<"SEMUA" | "Pemasukan" | "Pengeluaran">("SEMUA")
  const [filterKategori, setFilterKategori] = useState<string>("SEMUA")
  const [filterDompet, setFilterDompet] = useState<string>("SEMUA")
  const [filterStartDate, setFilterStartDate] = useState<string>("")
  const [filterEndDate, setFilterEndDate] = useState<string>("")
  const [visibleCount, setVisibleCount] = useState(15)

  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null)

  const [formTipe, setFormTipe] = useState<"Pengeluaran" | "Pemasukan">("Pengeluaran")
  const [formTanggal, setFormTanggal] = useState<string>(
    new Date().toISOString().split("T")[0]
  )
  const [formKategori, setFormKategori] = useState<string>("Makanan & Minuman")
  const [formDompet, setFormDompet] = useState<string>(
    wallets.length > 0 ? wallets[0].nama : "Tunai"
  )
  const [formNominal, setFormNominal] = useState<string>("")
  const [formDeskripsi, setFormDeskripsi] = useState<string>("")

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const showFeedback = (type: "success" | "error", message: string) => {
    setFeedback({ type, message })
    setTimeout(() => {
      setFeedback(null)
    }, 4000)
  }

  const availableCategories = useMemo(() => {
    const set = new Set<string>(CATEGORY_SUGGESTIONS)
    transactions.forEach((t) => {
      if (t.kategori) set.add(t.kategori)
    })
    return Array.from(set)
  }, [transactions])

  const activePeriodOption = useMemo(
    () => PERIOD_OPTIONS.find((p) => p.value === periodFilter) || PERIOD_OPTIONS[1],
    [periodFilter]
  )

  const filteredTransactions = useMemo(() => {
    const cutoff =
      !filterStartDate && !filterEndDate && activePeriodOption.days
        ? getCutoffIsoDate(activePeriodOption.days)
        : null

    return transactions.filter((t) => {
      if (cutoff && t.tanggal < cutoff) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchDeskripsi = t.deskripsi.toLowerCase().includes(q)
        const matchKategori = t.kategori.toLowerCase().includes(q)
        const matchDompet = (t.dompet || "").toLowerCase().includes(q)
        if (!matchDeskripsi && !matchKategori && !matchDompet) return false
      }
      if (filterTipe !== "SEMUA" && t.tipe !== filterTipe) return false
      if (filterKategori !== "SEMUA" && t.kategori !== filterKategori) return false
      if (
        filterDompet !== "SEMUA" &&
        (t.dompet || "Tunai").toLowerCase() !== filterDompet.toLowerCase()
      )
        return false
      if (filterStartDate && t.tanggal < filterStartDate) return false
      if (filterEndDate && t.tanggal > filterEndDate) return false
      return true
    })
  }, [
    transactions,
    activePeriodOption,
    searchQuery,
    filterTipe,
    filterKategori,
    filterDompet,
    filterStartDate,
    filterEndDate,
  ])

  const visibleTransactions = useMemo(
    () => filteredTransactions.slice(0, visibleCount),
    [filteredTransactions, visibleCount]
  )
  const remainingCount = filteredTransactions.length - visibleCount

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka)
  }

  const handleOpenCreateModal = () => {
    setEditingTransaction(null)
    setFormTipe("Pengeluaran")
    setFormTanggal(new Date().toISOString().split("T")[0])
    setFormKategori("Makanan & Minuman")
    setFormDompet(wallets.length > 0 ? wallets[0].nama : "Tunai")
    setFormNominal("")
    setFormDeskripsi("")
    setFormError(null)
    setIsFormModalOpen(true)
  }

  useEffect(() => {
    if (searchParams && searchParams.get("action") === "create") {
      const timer = setTimeout(() => {
        setIsFormModalOpen(true)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [searchParams])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isFormModalOpen) setIsFormModalOpen(false)
        if (deletingTransaction) setDeletingTransaction(null)
      }
    }
    if (isFormModalOpen || deletingTransaction) {
      window.addEventListener("keydown", handleKeyDown)
    }
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isFormModalOpen, deletingTransaction])

  const handleOpenEditModal = (t: Transaction) => {
    setEditingTransaction(t)
    setFormTipe(t.tipe)
    setFormTanggal(t.tanggal)
    setFormKategori(t.kategori)
    setFormDompet(t.dompet || "Tunai")
    setFormNominal(t.nominal.toString())
    setFormDeskripsi(t.deskripsi)
    setFormError(null)
    setIsFormModalOpen(true)
  }

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const parsedNominal = Number(formNominal)
    if (!formNominal || isNaN(parsedNominal) || parsedNominal <= 0) {
      setFormError("Nominal harus berupa angka bulat positif lebih dari 0.")
      return
    }

    if (!formDeskripsi.trim()) {
      setFormError("Deskripsi transaksi wajib diisi.")
      return
    }

    const payload: TransactionInput = {
      tanggal: formTanggal,
      kategori: formKategori.trim(),
      nominal: Math.round(parsedNominal),
      tipe: formTipe,
      dompet: formDompet.trim(),
      deskripsi: formDeskripsi.trim(),
    }

    setIsSubmitting(true)

    if (editingTransaction) {
      const res = await updateTransactionAction(editingTransaction.id, payload)
      setIsSubmitting(false)

      if (res.success && res.data) {
        const updated = res.data as Transaction
        setTransactions((prev) =>
          prev.map((t) => (t.id === updated.id ? updated : t))
        )
        setIsFormModalOpen(false)
        showFeedback("success", "Transaksi berhasil diperbarui!")
        router.refresh()
      } else {
        setFormError(res.error || "Gagal memperbarui transaksi.")
      }
    } else {
      const res = await createTransactionAction(payload)
      setIsSubmitting(false)

      if (res.success && res.data) {
        const created = res.data as Transaction
        setTransactions((prev) => [created, ...prev])
        setIsFormModalOpen(false)
        showFeedback("success", "Transaksi baru berhasil ditambahkan!")
        router.refresh()
      } else {
        setFormError(res.error || "Gagal menambahkan transaksi.")
      }
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingTransaction) return

    setIsSubmitting(true)
    const res = await deleteTransactionAction(deletingTransaction.id)
    setIsSubmitting(false)

    if (res.success) {
      setTransactions((prev) => prev.filter((t) => t.id !== deletingTransaction.id))
      setDeletingTransaction(null)
      showFeedback("success", "Transaksi berhasil dihapus!")
      router.refresh()
    } else {
      showFeedback("error", res.error || "Gagal menghapus transaksi.")
      setDeletingTransaction(null)
    }
  }

  const handleResetFilters = () => {
    setSearchQuery("")
    setPeriodFilter("30d")
    setFilterTipe("SEMUA")
    setFilterKategori("SEMUA")
    setFilterDompet("SEMUA")
    setFilterStartDate("")
    setFilterEndDate("")
    setVisibleCount(15)
  }

  const hasActiveFilter =
    searchQuery !== "" ||
    periodFilter !== "30d" ||
    filterTipe !== "SEMUA" ||
    filterKategori !== "SEMUA" ||
    filterDompet !== "SEMUA" ||
    filterStartDate !== "" ||
    filterEndDate !== ""

  const totalFilteredPemasukan = filteredTransactions
    .filter((t) => t.tipe === "Pemasukan")
    .reduce((acc, curr) => acc + Number(curr.nominal), 0)

  const totalFilteredPengeluaran = filteredTransactions
    .filter((t) => t.tipe === "Pengeluaran")
    .reduce((acc, curr) => acc + Number(curr.nominal), 0)

  return (
    <AppLayout currentPath="/transaksi" userEmail={userEmail}>
      <div className="max-w-5xl mx-auto space-y-6 text-[#0F1B2D] dark:text-[#F3FAF6] pb-12">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-[#0F1B2D] dark:border-[#2A4766]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Riwayat Transaksi
            </h1>
            <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5 font-medium">
              Telusuri seluruh pemasukan dan pengeluaran berdasarkan rentang waktu, kategori, atau dompet.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle className="w-9 h-9" />
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="dompi-btn inline-flex items-center justify-center h-10 px-4 rounded-full bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] font-display font-extrabold cursor-pointer text-xs sm:text-sm"
              title="Tambah Transaksi Baru"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="ml-1.5">Tambah Transaksi</span>
            </button>
          </div>
        </div>
        {feedback && (
          <div
            className={`p-4 rounded-2xl flex items-center justify-between border-2 border-[#0F1B2D] shadow-brutal transition-all ${
              feedback.type === "success"
                ? "bg-[#34D3A5] text-[#0F1B2D]"
                : "bg-[#FFE8E6] text-[#0F1B2D]"
            }`}
          >
            <div className="flex items-center gap-3 text-xs sm:text-sm font-display font-bold">
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 stroke-[2.5]" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 stroke-[2.5]" />
              )}
              <span>{feedback.message}</span>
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

        {/* Toolbar */}
        <div className="dompi-card p-5 sm:p-6 space-y-4">
          {/* Period Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dashed border-[#19A98A]/50">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {PERIOD_OPTIONS.map((opt) => {
                const isActive = periodFilter === opt.value && !filterStartDate && !filterEndDate
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setPeriodFilter(opt.value)
                      setFilterStartDate("")
                      setFilterEndDate("")
                      setVisibleCount(15)
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-[#34D3A5] text-[#0F1B2D] border-[#0F1B2D] shadow-brutal-sm"
                        : "bg-[#F3FAF6] dark:bg-[#0B1522] text-[#4A5B6B] dark:text-[#9BB4CC] border-[#0F1B2D]/25 dark:border-[#2A4766] hover:border-[#0F1B2D] hover:text-[#0F1B2D] dark:hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
            <span className="text-xs font-bold text-[#4A5B6B] dark:text-[#9BB4CC]">
              {filterStartDate || filterEndDate ? "Rentang tanggal kustom" : `Periode: ${activePeriodOption.label}`}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-5 flex items-center gap-2.5 bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-full px-3.5 py-2 focus-within:ring-2 focus-within:ring-[#34D3A5]">
              <Search className="w-4 h-4 text-[#4A5B6B] shrink-0 stroke-[2.5]" />
              <input
                type="text"
                placeholder="Cari deskripsi, kategori, atau dompet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs sm:text-sm w-full placeholder-[#4A5B6B] font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[#4A5B6B] hover:text-[#0F1B2D] cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2.5]" />
                </button>
              )}
            </div>

            <div className="md:col-span-3 flex bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-full p-1">
              {(["SEMUA", "Pengeluaran", "Pemasukan"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterTipe(t)}
                  className={`flex-1 py-1.5 text-xs font-display font-extrabold rounded-full transition cursor-pointer ${
                    filterTipe === t
                      ? "bg-[#16324F] text-[#F3FAF6]"
                      : "text-[#4A5B6B] dark:text-[#9BB4CC] hover:text-[#0F1B2D]"
                  }`}
                >
                  {t === "SEMUA" ? "Semua" : t === "Pengeluaran" ? "Keluar" : "Masuk"}
                </button>
              ))}
            </div>

            <div className="md:col-span-2">
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-full px-3 py-2 text-xs outline-none font-display font-bold"
              >
                <option value="SEMUA">Semua Kategori</option>
                {availableCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={filterDompet}
                onChange={(e) => setFilterDompet(e.target.value)}
                className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-full px-3 py-2 text-xs outline-none font-display font-bold"
              >
                <option value="SEMUA">Semua Dompet</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.nama}>
                    {w.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-dashed border-[#19A98A]/50">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-full px-3 py-1 text-xs font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#4A5B6B]" />
                <span className="text-[#4A5B6B] font-display font-bold">Dari:</span>
                <input
                  type="date"
                  value={filterStartDate}
                  onChange={(e) => {
                    setFilterStartDate(e.target.value)
                    setPeriodFilter("all")
                    setVisibleCount(15)
                  }}
                  className="bg-transparent outline-none text-xs font-mono"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-full px-3 py-1 text-xs font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#4A5B6B]" />
                <span className="text-[#4A5B6B] font-display font-bold">Sampai:</span>
                <input
                  type="date"
                  value={filterEndDate}
                  onChange={(e) => {
                    setFilterEndDate(e.target.value)
                    setPeriodFilter("all")
                    setVisibleCount(15)
                  }}
                  className="bg-transparent outline-none text-xs font-mono"
                />
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="dompi-btn flex items-center gap-1.5 text-xs font-display font-bold px-3 py-1.5 rounded-full bg-white dark:bg-[#16324F] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-display font-extrabold">
              <span className="px-2.5 py-1 rounded-full bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D]">
                {filteredTransactions.length} Transaksi
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#D9F3EA] text-[#0E7C66] border border-[#0F1B2D] font-mono">
                +{formatRupiah(totalFilteredPemasukan)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FFE8E6] text-[#0F1B2D] border border-[#0F1B2D] font-mono">
                -{formatRupiah(totalFilteredPengeluaran)}
              </span>
            </div>
          </div>
        </div>

        {/* Receipt List */}
        <div className="receipt-group">
          {filteredTransactions.length === 0 ? (
            <div className="py-16 text-center px-4">
              <div className="w-14 h-14 bg-[#D9F3EA] border-2 border-[#0F1B2D] rounded-2xl flex items-center justify-center mx-auto mb-3 text-[#0F1B2D] shadow-brutal-sm">
                <Filter className="w-6 h-6 stroke-[2.5]" />
              </div>
              <h3 className="text-base font-extrabold font-display mb-1">
                Tidak Ada Transaksi Ditemukan
              </h3>
              <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] max-w-sm mx-auto mb-5 font-medium">
                {hasActiveFilter
                  ? "Coba sesuaikan kata kunci pencarian atau ubah filter untuk menemukan transaksi."
                  : "Belum ada transaksi yang tercatat di akunmu. Mulai catat transaksi pertama sekarang."}
              </p>
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="dompi-btn px-4 py-2 bg-white dark:bg-[#16324F] rounded-full text-xs font-display font-bold cursor-pointer"
                >
                  Reset Semua Filter
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenCreateModal}
                  className="dompi-btn px-5 py-2.5 bg-[#34D3A5] text-[#0F1B2D] rounded-full text-xs font-display font-extrabold cursor-pointer"
                >
                  Tambah Transaksi Pertama
                </button>
              )}
            </div>
          ) : (
            <div>
              {visibleTransactions.map((trx) => {
                const isIncome = trx.tipe === "Pemasukan"
                return (
                  <div
                    key={trx.id}
                    className="receipt-row p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border-2 border-[#0F1B2D] ${
                          isIncome ? "bg-[#D9F3EA]" : "bg-[#FFE8E6]"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="w-5 h-5 text-[#0F1B2D] stroke-[2.6]" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5 text-[#0F1B2D] stroke-[2.6]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="text-sm font-bold truncate">{trx.deskripsi}</p>
                          <span className="text-[10px] font-display font-bold bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] px-2 py-0.5 rounded-full">
                            {trx.dompet || "Cash"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[#4A5B6B] dark:text-[#9BB4CC] text-[11px] font-medium">
                          <span className="font-mono">{trx.tanggal}</span>
                          <span>•</span>
                          <span>{trx.kategori}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <div className="text-left sm:text-right">
                        <p
                          className={`text-sm sm:text-base font-extrabold font-display tabular-nums ${
                            isIncome
                              ? "text-[#0E7C66] dark:text-[#34D3A5]"
                              : "text-[#0F1B2D] dark:text-[#F3FAF6]"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatRupiah(Number(trx.nominal))}
                        </p>
                        <p className="text-[10px] font-display font-bold uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC]">
                          {trx.tipe}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 opacity-95 sm:opacity-0 group-hover:opacity-100 transition">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(trx)}
                          title="Edit Transaksi"
                          className="p-2 bg-white dark:bg-[#16324F] border-2 border-[#0F1B2D] rounded-xl shadow-brutal-sm hover:bg-[#D9F3EA] hover:text-[#0F1B2D] transition cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingTransaction(trx)}
                          title="Hapus Transaksi"
                          className="p-2 bg-[#FFE8E6] text-[#0F1B2D] border-2 border-[#0F1B2D] rounded-xl shadow-brutal-sm hover:bg-[#FF7A70] transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {remainingCount > 0 && (
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 15)}
              className="dompi-btn px-4 py-2 rounded-full bg-white dark:bg-[#12243A] text-xs font-bold cursor-pointer"
            >
              Tampilkan lebih banyak (+{Math.min(15, remainingCount)} dari {remainingCount} lagi)
            </button>
            <span className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] font-medium">
              Menampilkan {visibleTransactions.length} dari {filteredTransactions.length}
            </span>
          </div>
        )}
      </div>

      {/* MODAL: Form Tambah / Edit */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-[#0F1B2D]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] overflow-hidden shadow-[6px_6px_0_#0F1B2D] animate-pop">
            <div className="flex items-center justify-between px-5 py-4 bg-[#D9F3EA] dark:bg-[#16324F] border-b-2 border-[#0F1B2D]">
              <h3 className="text-lg font-extrabold font-display tracking-tight">
                {editingTransaction ? "Edit Transaksi" : "Tambah Transaksi Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center hover:bg-[#F2B544] transition cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            <div className="p-6">
              {formError && (
                <div className="mb-4 p-3 rounded-xl bg-[#FFE8E6] border-2 border-[#0F1B2D] text-[#0F1B2D] text-xs font-bold font-display flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitForm} className="space-y-4">
                <div>
                  <label className="block text-xs font-display font-bold uppercase tracking-wider mb-1.5">
                    Tipe Transaksi
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-[#F3FAF6] dark:bg-[#0B1522] p-1 rounded-2xl border-2 border-[#0F1B2D]">
                    <button
                      type="button"
                      onClick={() => setFormTipe("Pengeluaran")}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-display font-extrabold transition cursor-pointer ${
                        formTipe === "Pengeluaran"
                          ? "bg-[#FFE8E6] text-[#0F1B2D] border-2 border-[#0F1B2D]"
                          : "text-[#4A5B6B]"
                      }`}
                    >
                      <ArrowUpRight className="w-4 h-4 stroke-[2.6]" />
                      <span>Pengeluaran</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormTipe("Pemasukan")}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-display font-extrabold transition cursor-pointer ${
                        formTipe === "Pemasukan"
                          ? "bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D]"
                          : "text-[#4A5B6B]"
                      }`}
                    >
                      <ArrowDownLeft className="w-4 h-4 stroke-[2.6]" />
                      <span>Pemasukan</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="nominal"
                    className="block text-xs font-display font-bold uppercase tracking-wider mb-1"
                  >
                    Nominal (Rp)
                  </label>
                  <div className="bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#34D3A5]">
                    <input
                      id="nominal"
                      type="number"
                      required
                      min={1}
                      step={1}
                      placeholder="Contoh: 35000"
                      value={formNominal}
                      onChange={(e) => setFormNominal(e.target.value)}
                      className="bg-transparent border-none outline-none text-base font-display font-extrabold tabular-nums w-full"
                    />
                  </div>
                  {formNominal && Number(formNominal) > 0 && (
                    <p className="text-[11px] font-display font-bold text-[#0E7C66] dark:text-[#34D3A5] mt-1 tabular-nums">
                      {formatRupiah(Number(formNominal))}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="deskripsi"
                    className="block text-xs font-display font-bold uppercase tracking-wider mb-1"
                  >
                    Deskripsi
                  </label>
                  <input
                    id="deskripsi"
                    type="text"
                    required
                    placeholder="Contoh: Makan siang nasi padang"
                    value={formDeskripsi}
                    onChange={(e) => setFormDeskripsi(e.target.value)}
                    className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="tanggal"
                      className="block text-xs font-display font-bold uppercase tracking-wider mb-1"
                    >
                      Tanggal
                    </label>
                    <input
                      id="tanggal"
                      type="date"
                      required
                      value={formTanggal}
                      onChange={(e) => setFormTanggal(e.target.value)}
                      className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3 py-2 text-xs outline-none font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="dompet"
                      className="block text-xs font-display font-bold uppercase tracking-wider mb-1"
                    >
                      Dompet / Rekening
                    </label>
                    <select
                      id="dompet"
                      value={formDompet}
                      onChange={(e) => setFormDompet(e.target.value)}
                      className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3 py-2 text-xs outline-none font-display font-bold"
                    >
                      {wallets.map((w) => (
                        <option key={w.id} value={w.nama}>
                          {w.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="kategori"
                    className="block text-xs font-display font-bold uppercase tracking-wider mb-1"
                  >
                    Kategori
                  </label>
                  <select
                    id="kategori"
                    value={formKategori}
                    onChange={(e) => setFormKategori(e.target.value)}
                    className="w-full bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3 py-2 text-xs outline-none font-display font-bold"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-dashed border-[#19A98A]/40">
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="dompi-btn px-4 py-2.5 rounded-2xl text-xs font-display font-bold bg-white dark:bg-[#16324F] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="dompi-btn flex items-center gap-1.5 bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] font-display font-extrabold px-5 py-2.5 rounded-2xl text-xs cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <span>
                        {editingTransaction ? "Simpan Perubahan" : "Simpan Transaksi"}
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Konfirmasi Hapus */}
      {deletingTransaction && (
        <div className="fixed inset-0 bg-[#0F1B2D]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] p-6 shadow-[6px_6px_0_#0F1B2D] animate-pop">
            <h3 className="text-lg font-extrabold font-display mb-1">Hapus Transaksi?</h3>
            <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed mb-4 font-medium">
              Apakah kamu yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="bg-[#F3FAF6] dark:bg-[#0B1522] border-[1.5px] border-dashed border-[#19A98A] rounded-2xl p-3.5 mb-4 text-xs space-y-1">
              <p className="font-bold">{deletingTransaction.deskripsi}</p>
              <p className="text-[#4A5B6B] dark:text-[#9BB4CC] text-[11px]">
                {deletingTransaction.tanggal} • {deletingTransaction.kategori} (
                {deletingTransaction.dompet || "Cash"})
              </p>
              <p className="font-display font-extrabold text-sm pt-1">
                {deletingTransaction.tipe === "Pemasukan" ? "+" : "-"}
                {formatRupiah(Number(deletingTransaction.nominal))}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-dashed border-[#19A98A]/40 pt-3">
              <button
                type="button"
                onClick={() => setDeletingTransaction(null)}
                className="dompi-btn px-4 py-2 rounded-2xl text-xs font-display font-bold bg-white dark:bg-[#16324F] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="dompi-btn flex items-center gap-1.5 bg-[#FF7A70] text-[#0F1B2D] font-display font-extrabold px-4 py-2 rounded-2xl text-xs cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <span>Hapus Transaksi</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
