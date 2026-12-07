import React from 'react'

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#F3FAF6] dark:bg-[#0B1522] journal-dots text-[#0F1B2D] dark:text-[#F3FAF6] font-sans">
      {/* Top Navigation Progress Indicator Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-[#34D3A5] border-b border-[#0F1B2D] z-50 animate-pulse" />

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div className="space-y-2">
            <div className="h-8 w-48 sm:w-64 bg-[#D9F3EA] dark:bg-[#16324F] rounded-xl border border-[#0F1B2D]/20 animate-pulse" />
            <div className="h-4 w-32 sm:w-44 bg-[#D9F3EA] dark:bg-[#16324F] rounded-lg animate-pulse" />
          </div>
          <div className="h-10 w-32 bg-[#D9F3EA] dark:bg-[#16324F] rounded-full border border-[#0F1B2D]/20 animate-pulse" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 dompi-card p-5 space-y-3 animate-pulse"
            >
              <div className="h-4 w-24 bg-[#D9F3EA] dark:bg-[#16324F] rounded-md" />
              <div className="h-8 w-36 bg-[#D9F3EA] dark:bg-[#16324F] rounded-lg" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 dompi-card p-6 space-y-4 animate-pulse">
            <div className="h-5 w-40 bg-[#D9F3EA] dark:bg-[#16324F] rounded-md" />
            <div className="h-60 w-full bg-[#F3FAF6] dark:bg-[#0B1522] rounded-xl" />
          </div>

          <div className="h-80 dompi-card p-6 space-y-4 animate-pulse">
            <div className="h-5 w-32 bg-[#D9F3EA] dark:bg-[#16324F] rounded-md" />
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 w-full bg-[#F3FAF6] dark:bg-[#0B1522] rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
