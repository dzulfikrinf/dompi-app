'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Sidebar from '@/components/dashboard/sidebar'
import MobileNav from '@/components/dashboard/mobile-nav'
import { LogoutModal } from '@/components/ui/logout-modal'

type AppLayoutProps = {
  currentPath: string
  userEmail?: string
  children: React.ReactNode
  fullBleed?: boolean
  onToneChange?: (isWarm: boolean) => void
}

export default function AppLayout({
  currentPath,
  userEmail,
  children,
  fullBleed = false,
  onToneChange,
}: AppLayoutProps) {
  const router = useRouter()
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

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

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans selection:bg-[#34D3A5] selection:text-[#0F1B2D] relative">
      {/* Curved Floating Icon-Rail Sidebar */}
      <Sidebar
        currentPath={currentPath}
        userEmail={userEmail}
        onLogout={() => setShowLogoutModal(true)}
        onToneChange={onToneChange}
      />

      {/* Main Content Wrapper */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {fullBleed ? (
          <main className="flex-1 pb-20 lg:pb-0">{children}</main>
        ) : (
          <main className="flex-1 journal-dots pb-24 lg:pb-12 animate-fade-in max-w-[1440px] mx-auto w-full p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        )}
      </div>

      {/* Mobile Navigation Bottom Bar & Drawer */}
      <MobileNav
        currentPath={currentPath}
        userEmail={userEmail}
        onLogout={() => setShowLogoutModal(true)}
      />

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => !isLoggingOut && setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
      />
    </div>
  )
}
