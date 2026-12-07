"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Mail, Lock, Loader2, ArrowRight, ArrowLeft } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { DompiMascot } from "@/components/brand/dompi-mascot"

export default function LoginForm() {
  const router = useRouter()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      const errParam = new URLSearchParams(window.location.search).get("error")
      if (errParam) return decodeURIComponent(errParam)
    }
    return null
  })
  const [message, setMessage] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const verifiedParam = params.get("verified")
      const msgParam = params.get("message")
      if (verifiedParam === "true") {
        return "Email kamu berhasil diverifikasi! Silakan masuk ke akunmu."
      }
      if (msgParam) return decodeURIComponent(msgParam)
    }
    return null
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    try {
      const supabase = createClient()

      if (mode === "login") {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (signInError) {
          if (signInError.message.toLowerCase().includes("invalid login credentials")) {
            setError("Email atau kata sandi tidak valid.")
          } else if (signInError.message.toLowerCase().includes("email not confirmed")) {
            setError("Email belum dikonfirmasi. Silakan buka tautan konfirmasi di kotak masuk emailmu terlebih dahulu.")
          } else {
            setError(signInError.message)
          }
          setLoading(false)
          return
        }

        if (data.user && !data.user.email_confirmed_at) {
          await supabase.auth.signOut()
          setError("Email belum diverifikasi. Silakan periksa tautan konfirmasi di kotak masuk emailmu sebelum masuk.")
          setLoading(false)
          return
        }

        router.push("/beranda")
        router.refresh()
      } else {
        if (password.length < 6) {
          setError("Kata sandi minimal 6 karakter.")
          setLoading(false)
          return
        }

        const redirectOrigin =
          typeof window !== "undefined" && window.location.origin
            ? window.location.origin
            : process.env.NEXT_PUBLIC_APP_URL || ""

        const emailRedirectTo = redirectOrigin
          ? `${redirectOrigin}/auth/callback?next=/beranda`
          : undefined

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo,
          },
        })

        if (signUpError) {
          if (
            signUpError.message.toLowerCase().includes("already registered") ||
            signUpError.message.toLowerCase().includes("already exists") ||
            signUpError.message.toLowerCase().includes("user already")
          ) {
            setError("Email ini sudah terdaftar. Silakan beralih ke tab 'Masuk' untuk masuk ke akunmu.")
          } else {
            setError(signUpError.message)
          }
          setLoading(false)
          return
        }

        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setError("Email ini sudah terdaftar. Silakan beralih ke tab 'Masuk' untuk masuk ke akunmu.")
          setLoading(false)
          return
        }

        if (data.session) {
          router.push("/beranda")
          router.refresh()
        } else {
          setMessage(
            "Pendaftaran berhasil! Tautan konfirmasi telah dikirim ke emailmu. Silakan klik tautan di kotak masuk untuk mengaktifkan akun."
          )
          setLoading(false)
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Terjadi kesalahan yang tidak terduga. Silakan coba lagi.")
      }
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F3FAF6] dark:bg-[#0B1522] journal-dots text-[#0F1B2D] dark:text-[#F3FAF6] flex flex-col justify-center items-center px-4 py-12 relative font-sans selection:bg-[#34D3A5] selection:text-[#0F1B2D]">
      {/* Top action buttons */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
        <Link
          href="/"
          className="dompi-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#12243A] text-xs font-display font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Ke Landing Page</span>
        </Link>
      </div>

      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>

      {/* Main card */}
      <div className="w-full max-w-sm dompi-hero-box p-6 sm:p-8">
        {/* Brand header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#D9F3EA] border-2 border-[#0F1B2D] flex items-center justify-center mb-3 shadow-[3px_3px_0_#0F1B2D]">
            <DompiMascot width={36} height={33} />
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl font-extrabold font-display tracking-tight">
              dompi.
            </span>
            <span className="text-[10px] font-display font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D]">
              JURNAL KEUANGAN
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-extrabold font-display">
            {mode === "login" ? "Masuk ke Akunmu" : "Buat Akun Baru"}
          </h1>
          <p className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] mt-1 font-medium">
            {mode === "login"
              ? "Catat duit tanpa drama, langsung sinkron Web & Telegram."
              : "Mulai rapikan dompetmu bersama asisten cerdas Dompi."}
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("login")
              setError(null)
              setMessage(null)
            }}
            className={`py-2 text-xs font-display font-extrabold rounded-xl transition cursor-pointer ${
              mode === "login"
                ? "bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] shadow-brutal-sm"
                : "text-[#4A5B6B] dark:text-[#9BB4CC] hover:text-[#0F1B2D] dark:hover:text-white"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register")
              setError(null)
              setMessage(null)
            }}
            className={`py-2 text-xs font-display font-extrabold rounded-xl transition cursor-pointer ${
              mode === "register"
                ? "bg-[#34D3A5] text-[#0F1B2D] border-2 border-[#0F1B2D] shadow-brutal-sm"
                : "text-[#4A5B6B] dark:text-[#9BB4CC] hover:text-[#0F1B2D] dark:hover:text-white"
            }`}
          >
            Daftar Akun
          </button>
        </div>

        {/* Feedback notifications */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FFE8E6] border-2 border-[#0F1B2D] text-[#0F1B2D] text-xs font-semibold leading-relaxed">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-[#D9F3EA] border-2 border-[#0F1B2D] text-[#0F1B2D] text-xs font-semibold leading-relaxed">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-xs font-display font-bold uppercase tracking-wider mb-1"
              htmlFor="email"
            >
              Email
            </label>
            <div className="flex items-center gap-2.5 bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#34D3A5] transition">
              <Mail className="w-4 h-4 text-[#4A5B6B]" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="bg-transparent border-none outline-none text-xs sm:text-sm w-full placeholder-[#4A5B6B] font-medium"
              />
            </div>
          </div>

          <div>
            <label
              className="block text-xs font-display font-bold uppercase tracking-wider mb-1"
              htmlFor="password"
            >
              Kata Sandi
            </label>
            <div className="flex items-center gap-2.5 bg-[#F3FAF6] dark:bg-[#0B1522] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#34D3A5] transition">
              <Lock className="w-4 h-4 text-[#4A5B6B]" />
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent border-none outline-none text-xs sm:text-sm w-full placeholder-[#4A5B6B] font-medium"
              />
            </div>
            {mode === "register" && (
              <p className="text-[11px] text-[#4A5B6B] dark:text-[#9BB4CC] mt-1">
                Minimal 6 karakter.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="dompi-btn w-full flex items-center justify-center gap-2 bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] font-display font-extrabold py-3 px-4 rounded-2xl text-xs sm:text-sm mt-5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses...</span>
              </>
            ) : mode === "login" ? (
              <>
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </>
            ) : (
              <>
                <span>Daftar Akun Gratis</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
