'use client'

import React, { useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { setTheme, resolvedTheme } = useTheme()

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const sizeClass = className.includes('w-') ? '' : 'w-9 h-9 sm:w-10 sm:h-10'

  if (!mounted) {
    return (
      <div
        className={`rounded-full border-2 border-[#0F1B2D] dark:border-[#2A4766] ${sizeClass} ${className}`}
      />
    )
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      title={isDark ? 'Mode Terang' : 'Mode Gelap'}
      className={`inline-flex items-center justify-center rounded-full border-2 border-[#0F1B2D] dark:border-[#2A4766] bg-white dark:bg-[#16324F] text-[#0F1B2D] dark:text-[#F3FAF6] dompi-btn cursor-pointer ${sizeClass} ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 stroke-[2.4]" />
      ) : (
        <Moon className="w-4 h-4 stroke-[2.4]" />
      )}
    </button>
  )
}
