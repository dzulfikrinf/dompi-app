'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { createClient } from '@/lib/supabase/client'
import AppLayout from '@/components/layout/app-layout'
import { LogoutModal } from '@/components/ui/logout-modal'
import { TelegramConnectionInfo } from '@/lib/services/telegram-service'
import {
  generateTelegramPairingTokenAction,
  disconnectTelegramAction,
  getTelegramStatusAction,
} from './actions'
import {
  Settings,
  User,
  ShieldCheck,
  Send,
  LogOut,
  Info,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Loader2,
  Unlink,
  CheckCircle2,
  Sun,
  Moon,
  BookOpen,
  Sliders,
  Lock,
} from 'lucide-react'

type PengaturanClientProps = {
  userEmail?: string
  userCreatedAt?: string
  initialTelegramInfo?: TelegramConnectionInfo
}

export default function PengaturanClient({
  userEmail,
  userCreatedAt,
  initialTelegramInfo,
}: PengaturanClientProps) {
  const router = useRouter()
  const { setTheme, resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const [telegramInfo, setTelegramInfo] = useState<TelegramConnectionInfo>(
    initialTelegramInfo || { isConnected: false }
  )
  const [isGeneratingToken, setIsGeneratingToken] = useState(false)
  const [pairingUrl, setPairingUrl] = useState<string | null>(null)
  const [pairingToken, setPairingToken] = useState<string | null>(null)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/login')
      router.refresh()
    } catch (err) {
      console.error('Error logging out:', err)
      setIsLoggingOut(false)
      setShowLogoutModal(false)
    }
  }

  const handleGeneratePairing = async () => {
    setErrorMsg(null)
    setIsGeneratingToken(true)
    try {
      const res = await generateTelegramPairingTokenAction()
      if (res.success && res.botUrl && res.token) {
        setPairingUrl(res.botUrl)
        setPairingToken(res.token)
      } else {
        setErrorMsg(res.error || 'Gagal membuat tautan penghubung.')
      }
    } catch {
      setErrorMsg('Terjadi kesalahan saat menghubungi server.')
    } finally {
      setIsGeneratingToken(false)
    }
  }

  const handleDisconnect = async () => {
    if (!confirm('Apakah kamu yakin ingin memutuskan tautan bot Telegram dari akun Dompi ini?')) {
      return
    }

    setIsDisconnecting(true)
    setErrorMsg(null)
    try {
      const res = await disconnectTelegramAction()
      if (res.success) {
        setTelegramInfo({ isConnected: false })
        setPairingUrl(null)
        setPairingToken(null)
      } else {
        setErrorMsg(res.error || 'Gagal memutuskan tautan Telegram.')
      }
    } catch {
      setErrorMsg('Terjadi kendala saat memutuskan tautan.')
    } finally {
      setIsDisconnecting(false)
    }
  }

  const handleCheckStatus = async () => {
    try {
      const res = await getTelegramStatusAction()
      if (res.success && res.data) {
        setTelegramInfo(res.data)
        if (res.data.isConnected) {
          setPairingUrl(null)
          setPairingToken(null)
        }
      }
    } catch {
      //
    }
  }

  const handleCopyCommand = async () => {
    if (!pairingToken) return
    try {
      await navigator.clipboard.writeText(`/start ${pairingToken}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      //
    }
  }

  const formattedJoinDate = userCreatedAt
    ? new Date(userCreatedAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Pengguna Dompi'

  return (
    <AppLayout currentPath="/pengaturan" userEmail={userEmail}>
      <div className="max-w-4xl mx-auto space-y-6 text-[#0F1B2D] dark:text-[#F3FAF6] pb-16">
        {/* Page Title */}
        <div className="flex items-center gap-3.5 pb-4 border-b-2 border-[#0F1B2D] dark:border-[#2A4766]">
          <div className="w-12 h-12 rounded-2xl bg-[#34D3A5] text-[#0F1B2D] flex items-center justify-center border-2 border-[#0F1B2D] shadow-brutal shrink-0">
            <Settings className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Pengaturan
            </h1>
            <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5 font-medium">
              Kelola profil akun, sambungan bot Telegram, dan preferensi aplikasi.
            </p>
          </div>
        </div>

        {/* 1. Profil Pengguna */}
        <div className="dompi-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-dashed border-[#19A98A]/50 pb-3">
            <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold font-display">
              <div className="w-7 h-7 rounded-lg bg-[#F2B544] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
                <User className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span>Profil Akun</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#0F1B2D] font-display font-extrabold bg-[#34D3A5] border-2 border-[#0F1B2D] px-3 py-0.5 rounded-full">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              Akun Aktif
            </span>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-[#0F1B2D]/10 dark:border-[#2A4766] gap-2">
              <span className="text-[#4A5B6B] dark:text-[#9BB4CC] font-display font-bold">
                Alamat Email
              </span>
              <span className="font-bold font-mono bg-[#F3FAF6] dark:bg-[#0B1522] px-3 py-1 rounded-xl border border-[#0F1B2D] dark:border-[#2A4766]">
                {userEmail || 'Pengguna'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-[#0F1B2D]/10 dark:border-[#2A4766] gap-2">
              <span className="text-[#4A5B6B] dark:text-[#9BB4CC] font-display font-bold">
                Terdaftar Sejak
              </span>
              <span className="font-bold">{formattedJoinDate}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
              <span className="text-[#4A5B6B] dark:text-[#9BB4CC] font-display font-bold">
                Keamanan Akun
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold">
                <Lock className="w-3.5 h-3.5 stroke-[2.5] text-[#19A98A]" />
                Dilindungi Kata Sandi
              </span>
            </div>
          </div>
        </div>

        {/* 2. Integrasi Bot Telegram */}
        <div className="dompi-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-dashed border-[#19A98A]/50 pb-3">
            <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold font-display">
              <div className="w-7 h-7 rounded-lg bg-[#D9F3EA] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
                <Send className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span>Integrasi Bot Telegram</span>
            </div>
            {telegramInfo.isConnected ? (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold font-display text-[#0F1B2D] bg-[#34D3A5] border-2 border-[#0F1B2D] px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                Tersambung
              </span>
            ) : (
              <span className="text-xs font-extrabold font-display text-[#4A5B6B] dark:text-[#9BB4CC] bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] px-3 py-1 rounded-full">
                Belum Terhubung
              </span>
            )}
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC]">
            <p className="leading-relaxed font-medium">
              Sambungkan akun Telegram pribadimu dengan Dompi agar kamu bisa mencatat pengeluaran, mengecek saldo dompet, atau menanyakan rekap keuangan langsung lewat obrolan Telegram.
            </p>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-[#FFE8E6] border-2 border-[#0F1B2D] text-[#0F1B2D] text-xs font-bold">
                {errorMsg}
              </div>
            )}

            {telegramInfo.isConnected ? (
              <div className="space-y-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-[#19A98A]/40">
                    <span className="font-display font-bold">Nama Telegram:</span>
                    <span className="font-extrabold font-display text-[#0F1B2D] dark:text-[#F3FAF6]">
                      {telegramInfo.telegramFirstName || '-'}
                    </span>
                  </div>
                  {telegramInfo.telegramUsername && (
                    <div className="flex justify-between items-center py-1 border-b border-dashed border-[#19A98A]/40">
                      <span className="font-display font-bold">Username:</span>
                      <span className="font-mono font-bold text-[#0F1B2D] dark:text-[#F3FAF6]">
                        @{telegramInfo.telegramUsername}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-1">
                    <span className="font-display font-bold">Status Sambungan:</span>
                    <span className="text-[#0E7C66] dark:text-[#34D3A5] font-display font-extrabold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                      Khusus Terhubung ke Akun Ini
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="https://t.me/dompi25_bot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dompi-btn inline-flex items-center gap-2 py-2.5 px-4 rounded-full bg-[#34D3A5] text-[#0F1B2D] hover:bg-[#19A98A] text-xs font-display font-extrabold cursor-pointer"
                  >
                    <span>Buka Bot di Telegram</span>
                    <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
                  </a>
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={isDisconnecting}
                    className="dompi-btn inline-flex items-center gap-2 py-2.5 px-4 rounded-full bg-[#FFE8E6] text-[#0F1B2D] text-xs font-display font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isDisconnecting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Unlink className="w-3.5 h-3.5 stroke-[2.5]" />
                    )}
                    <span>Putuskan Tautan</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                {pairingUrl && pairingToken ? (
                  <div className="p-5 rounded-2xl bg-[#D9F3EA]/60 dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] space-y-4">
                    <div className="space-y-1">
                      <p className="font-extrabold font-display text-xs sm:text-sm text-[#0F1B2D] dark:text-[#F3FAF6]">
                        Langkah Menghubungkan ke Telegram:
                      </p>
                      <p className="text-xs font-medium">
                        Klik tombol di bawah untuk membuka bot Telegram secara langsung, atau salin kode perintah ke obrolan bot.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <a
                        href={pairingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dompi-btn flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#34D3A5] text-[#0F1B2D] hover:bg-[#19A98A] text-xs font-display font-extrabold text-center cursor-pointer"
                      >
                        <span>1. Buka Bot Telegram (@dompi25_bot)</span>
                        <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyCommand}
                        className="dompi-btn flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-white dark:bg-[#12243A] text-xs font-display font-bold text-[#0F1B2D] dark:text-[#F3FAF6] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[3] text-[#0E7C66]" />
                            <span>Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Salin Perintah</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span>
                        Kode:{' '}
                        <strong className="font-mono text-[#0F1B2D] dark:text-[#F3FAF6] font-bold">
                          /start {pairingToken}
                        </strong>{' '}
                        (Berlaku 15 menit)
                      </span>
                      <button
                        type="button"
                        onClick={handleCheckStatus}
                        className="font-display font-bold text-[#0F1B2D] dark:text-[#34D3A5] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3 stroke-[2.5]" />
                        <span>Cek Status</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={handleGeneratePairing}
                      disabled={isGeneratingToken}
                      className="dompi-btn inline-flex items-center gap-2 py-3 px-5 rounded-full bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] text-xs sm:text-sm font-display font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      {isGeneratingToken ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Menyiapkan Tautan...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 stroke-[2.5]" />
                          <span>Hubungkan ke Telegram</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 3. Preferensi Tampilan & Format */}
        <div className="dompi-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold font-display border-b border-dashed border-[#19A98A]/50 pb-3">
            <div className="w-7 h-7 rounded-lg bg-[#F2B544] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
              <Sliders className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span>Preferensi &amp; Tampilan</span>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-[#0F1B2D]/10 dark:border-[#2A4766] gap-2">
              <div>
                <span className="font-display font-bold block">Mode Tampilan</span>
                <span className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC]">
                  Pilih tema terang atau gelap sesuai kenyamanan matamu.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#0F1B2D] text-xs font-display font-bold transition cursor-pointer ${
                    !isDark
                      ? 'bg-[#34D3A5] text-[#0F1B2D] shadow-brutal-sm'
                      : 'bg-white text-[#0F1B2D]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Terang</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#0F1B2D] text-xs font-display font-bold transition cursor-pointer ${
                    isDark
                      ? 'bg-[#34D3A5] text-[#0F1B2D] shadow-brutal-sm'
                      : 'bg-[#16324F] text-[#F3FAF6]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Gelap</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-[#0F1B2D]/10 dark:border-[#2A4766] gap-2">
              <div>
                <span className="font-display font-bold block">Mata Uang Utama</span>
                <span className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC]">
                  Standar mata uang seluruh pencatatan transaksi.
                </span>
              </div>
              <span className="font-bold font-mono bg-[#F3FAF6] dark:bg-[#0B1522] px-3 py-1 rounded-xl border border-[#0F1B2D] dark:border-[#2A4766]">
                IDR (Rupiah Rp)
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2">
              <div>
                <span className="font-display font-bold block">Format Angka</span>
                <span className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC]">
                  Pemisah ribuan menggunakan tanda titik.
                </span>
              </div>
              <span className="font-bold font-mono">Rp25.000</span>
            </div>
          </div>
        </div>

        {/* 4. Pusat Bantuan & Panduan Cepat */}
        <div className="rounded-[22px] bg-[#F2B544]/30 dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] p-6 sm:p-7 space-y-3 shadow-brutal">
          <div className="flex items-center justify-between border-b border-dashed border-[#0F1B2D]/25 pb-3">
            <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold font-display">
              <div className="w-7 h-7 rounded-lg bg-[#F2B544] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
                <BookOpen className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span>Butuh Bantuan Cara Pakai?</span>
            </div>
            <Link
              href="/panduan"
              className="dompi-btn inline-flex items-center gap-1.5 text-xs font-display font-extrabold bg-[#F2B544] text-[#0F1B2D] px-3.5 py-1.5 rounded-full cursor-pointer"
            >
              <span>Buka Panduan</span>
              <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
            </Link>
          </div>

          <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed font-medium">
            Bingung format mengetik transaksi jamak, transfer uang antar dompet, atau cara meminta analisis keuangan bulanan? Lihat contoh kalimat dan cheat sheet lengkap di menu Panduan.
          </p>
        </div>

        {/* 5. Privasi & Keamanan Data */}
        <div className="dompi-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold font-display border-b border-dashed border-[#19A98A]/50 pb-3">
            <div className="w-7 h-7 rounded-lg bg-[#34D3A5] border border-[#0F1B2D] flex items-center justify-center text-[#0F1B2D]">
              <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span>Jaminan Privasi Data</span>
          </div>

          <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed font-medium">
            Seluruh catatan dompet dan transaksi keuanganmu bersifat 100% pribadi. Dompi tidak pernah membagikan atau menjual data keuanganmu kepada pihak mana pun.
          </p>
        </div>

        {/* 6. Keluar dari Akun */}
        <div className="dompi-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold font-display">Keluar dari Akun</h2>
            <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5 font-medium">
              Mengakhiri sesi aktif di perangkat ini dan kembali ke halaman login.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="dompi-btn flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#FF7A70] text-[#0F1B2D] text-xs sm:text-sm font-display font-extrabold cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4 stroke-[2.5]" />
            <span>Keluar Sekarang</span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-[#4A5B6B] dark:text-[#9BB4CC] pt-2 font-display font-bold">
          <Info className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>dompi. • Asisten Keuangan Pribadi Indonesia</span>
        </div>
      </div>

      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => !isLoggingOut && setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
      />
    </AppLayout>
  )
}
