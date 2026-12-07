'use client'

import React from 'react'
import { LogOut, Loader2 } from 'lucide-react'

type LogoutModalProps = {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isLoading?: boolean
}

export function LogoutModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: LogoutModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B2D]/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-[26px] w-full max-w-sm overflow-hidden shadow-[6px_6px_0_#0F1B2D] p-6 text-center space-y-4 text-[#0F1B2D] dark:text-[#F3FAF6] animate-pop">
        <div className="w-12 h-12 rounded-2xl bg-[#F2B544] border-2 border-[#0F1B2D] text-[#0F1B2D] flex items-center justify-center mx-auto shadow-[3px_3px_0_#0F1B2D]">
          <LogOut className="w-6 h-6 stroke-[2.5]" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-extrabold font-display tracking-tight">
            Konfirmasi Keluar
          </h3>
          <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] leading-relaxed font-medium">
            Apakah kamu yakin ingin keluar dari akun Dompi? Kamu perlu masuk kembali untuk mengakses jurnal keuanganmu.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2.5 pt-2 border-t border-dashed border-[#19A98A]/40">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="dompi-btn flex-1 py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-display font-bold text-[#0F1B2D] dark:text-[#F3FAF6] bg-[#F3FAF6] dark:bg-[#16324F] hover:bg-[#D9F3EA] cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="dompi-btn flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-2xl text-xs sm:text-sm font-display font-extrabold bg-[#FF7A70] hover:bg-[#ff6458] text-[#0F1B2D] cursor-pointer disabled:opacity-50"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Ya, Keluar</span>
          </button>
        </div>
      </div>
    </div>
  )
}
