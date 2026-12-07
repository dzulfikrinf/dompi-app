'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import AppLayout from '@/components/layout/app-layout'
import {
  Send,
  Sparkles,
  RotateCcw,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  List,
  Check,
  RefreshCw,
  Trash2,
  ArrowRightLeft,
} from 'lucide-react'
import { sendChatMessageAction, ChatActionResult } from './actions'
import { ThemeToggle } from '@/components/theme-toggle'
import { DompiMascot } from '@/components/brand/dompi-mascot'

type Message = {
  id: string
  sender: 'user' | 'assistant'
  text: string
  timestamp: string
  action?: string
  actionType?: string
  affectedTransaction?: {
    id: number
    tanggal: string
    kategori: string
    nominal: number
    tipe: 'Pengeluaran' | 'Pemasukan'
    dompet?: string
    deskripsi: string
  }
  affectedTransactions?: Array<{
    id: number
    tanggal: string
    kategori: string
    nominal: number
    tipe: 'Pengeluaran' | 'Pemasukan'
    dompet?: string
    deskripsi: string
  }>
  isError?: boolean
}

const SAMPLE_PROMPTS = [
  'Tadi makan siang 25rb Cash dan beli bensin 50rb Rekening Utama',
  'Pindahin 100rb dari Rekening Utama ke Cash',
  'Analisis keuanganku bulan ini, aku boncos di apa aja?',
  'Koreksi saldo Cash asliku sekarang jadi 50.000',
  'Gimana tips mengatur budget keuangan pribadi?',
]

function getActionBadge(actionType?: string) {
  if (!actionType) return null

  switch (actionType) {
    case 'RECORD_TRANSACTIONS':
    case 'record_transactions':
      return {
        label: 'Tersimpan',
        color: 'bg-[#34D3A5] text-[#0F1B2D]',
        icon: Check,
      }
    case 'UPDATE_TRANSACTION':
    case 'update_transaction':
      return {
        label: 'Diperbarui',
        color: 'bg-[#D9F3EA] text-[#0F1B2D]',
        icon: RefreshCw,
      }
    case 'DELETE_TRANSACTION':
    case 'delete_transaction':
      return {
        label: 'Dihapus',
        color: 'bg-[#FFE8E6] text-[#0F1B2D]',
        icon: Trash2,
      }
    case 'UNDO_TRANSACTION':
    case 'undo_transaction':
      return {
        label: 'Dipulihkan',
        color: 'bg-[#F2B544] text-[#0F1B2D]',
        icon: RotateCcw,
      }
    case 'TRANSFER_WALLET':
    case 'transfer_wallet_balance':
      return {
        label: 'Transfer Berhasil',
        color: 'bg-[#D9F3EA] text-[#0F1B2D]',
        icon: ArrowRightLeft,
      }
    case 'ADJUST_WALLET':
    case 'adjust_wallet_balance':
      return {
        label: 'Saldo Disesuaikan',
        color: 'bg-[#F2B544] text-[#0F1B2D]',
        icon: RefreshCw,
      }
    case 'CREATE_WALLET':
    case 'create_wallet':
      return {
        label: 'Dompet Baru',
        color: 'bg-[#34D3A5] text-[#0F1B2D]',
        icon: Check,
      }
    case 'UPDATE_WALLET':
    case 'update_wallet':
      return {
        label: 'Dompet Diperbarui',
        color: 'bg-[#D9F3EA] text-[#0F1B2D]',
        icon: RefreshCw,
      }
    case 'DELETE_WALLET':
    case 'delete_wallet':
      return {
        label: 'Dompet Dihapus',
        color: 'bg-[#FFE8E6] text-[#0F1B2D]',
        icon: Trash2,
      }
    case 'FINANCIAL_ANALYSIS':
    case 'financial_analysis':
      return {
        label: 'Analisis Keuangan',
        color: 'bg-[#F2B544] text-[#0F1B2D]',
        icon: Sparkles,
      }
    case 'QUERY_TRANSACTIONS':
    case 'query_transactions':
      return {
        label: 'Pencarian Transaksi',
        color: 'bg-[#C4B5FD] text-[#0F1B2D]',
        icon: List,
      }
    default:
      return null
  }
}

function renderFormattedChatMessage(text: string) {
  if (!text) return null

  const lines = text.split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, lineIdx) => {
        const bulletMatch = line.match(/^[ \t]*[\*\-\+]\s+(.+)$/)
        const lineContent = bulletMatch ? `• ${bulletMatch[1]}` : line
        const tokens = lineContent.split(/(\*\*[\s\S]+?\*\*|`[^`]+`)/g)

        return (
          <div key={lineIdx} className={line === '' ? 'h-2' : ''}>
            {tokens.map((token, tokenIdx) => {
              if (token.startsWith('**') && token.endsWith('**')) {
                return (
                  <strong key={tokenIdx} className="font-bold">
                    {token.slice(2, -2).replace(/\*/g, '')}
                  </strong>
                )
              }
              if (token.startsWith('`') && token.endsWith('`')) {
                return (
                  <code
                    key={tokenIdx}
                    className="font-mono bg-[#D9F3EA] dark:bg-[#16324F] px-1.5 py-0.5 rounded text-[11px]"
                  >
                    {token.slice(1, -1)}
                  </code>
                )
              }
              return token.replace(/\*{1,}/g, '')
            })}
          </div>
        )
      })}
    </div>
  )
}

export default function ChatClient({ userEmail }: { userEmail?: string }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Halo! Aku Dompi, asisten keuangan pribadimu. Kamu bisa kirim transaksi sekaligus, pindah saldo antar dompet, atau minta analisis keuanganmu pakai bahasa santai sehari-hari.',
      timestamp: 'Baru saja',
    },
  ])
  const [inputValue, setInputValue] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('q') || ''
    }
    return ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  useEffect(() => {
    if (inputValue) {
      inputRef.current?.focus()
    }
  }, [inputValue])

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim()
    if (!text || isLoading) return

    setInputValue('')
    setErrorMessage(null)

    const userMessage: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    const historyPayload = messages
      .filter((m) => !m.isError && m.text && m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({
        role: (m.sender === 'assistant' ? 'assistant' : 'user') as 'assistant' | 'user',
        text: m.text,
      }))

    try {
      const res: ChatActionResult = await sendChatMessageAction(text, historyPayload)

      if (res.success && res.reply) {
        const assistantMessage: Message = {
          id: 'res-' + Date.now(),
          sender: 'assistant',
          text: res.reply,
          timestamp: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          action: res.actionType,
          actionType: res.actionType,
          affectedTransaction: res.affectedTransaction,
          affectedTransactions: res.affectedTransactions,
        }
        setMessages((prev) => [...prev, assistantMessage])
      } else {
        const errorText = res.error || 'Maaf, Dompi gagal memproses pesan tersebut.'
        setErrorMessage(errorText)
        setMessages((prev) => [
          ...prev,
          {
            id: 'err-' + Date.now(),
            sender: 'assistant',
            text: errorText,
            timestamp: new Date().toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            isError: true,
          },
        ])
      }
    } catch {
      const genericError = 'Terjadi gangguan jaringan atau koneksi server.'
      setErrorMessage(genericError)
      setMessages((prev) => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          sender: 'assistant',
          text: genericError,
          timestamp: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
      setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
    }
  }

  const handleUndo = () => {
    handleSendMessage('batalkan penghapusan terakhir')
  }

  return (
    <AppLayout currentPath="/chat" userEmail={userEmail}>
      <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] lg:h-[calc(100vh-4rem)] flex flex-col gap-4 text-[#0F1B2D] dark:text-[#F3FAF6]">
        {/* Clean Contained Top Bar */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight flex items-center gap-2">
              <span>Chat AI Dompi</span>
              <span className="text-[10px] font-extrabold bg-[#F2B544] text-[#0F1B2D] border border-[#0F1B2D] px-2.5 py-0.5 rounded-full uppercase">
                AI AGENT
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#4A5B6B] dark:text-[#9BB4CC] mt-0.5 font-medium">
              Catat banyak transaksi atau minta analisis keuangan lewat obrolan santai.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle className="w-9 h-9" />
            <button
              type="button"
              onClick={handleUndo}
              disabled={isLoading}
              className="dompi-btn inline-flex items-center justify-center w-9 h-9 sm:w-auto sm:h-9 sm:px-3.5 rounded-full bg-white dark:bg-[#12243A] text-xs font-display font-bold cursor-pointer disabled:opacity-40"
              title="Pulihkan transaksi terakhir yang baru dihapus"
              aria-label="Batalkan penghapusan terakhir"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.4]" />
              <span className="hidden sm:inline ml-1.5">Batalkan</span>
            </button>
            <Link
              href="/transaksi"
              className="dompi-btn hidden sm:inline-flex items-center justify-center h-9 px-3.5 rounded-full bg-white dark:bg-[#12243A] text-xs font-display font-bold"
              title="Buka Riwayat Transaksi"
            >
              <List className="w-4 h-4 stroke-[2.4]" />
              <span className="ml-1.5">Riwayat</span>
            </Link>
          </div>
        </div>

        {/* Contained Rounded Chat Card (matching HTML reference view-bot) */}
        <div className="dompi-hero-box overflow-hidden flex-1 flex flex-col min-h-0">
          {/* Card Header */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#D9F3EA] dark:bg-[#16324F] border-b-2 border-[#0F1B2D] dark:border-[#2A4766] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <DompiMascot width={34} height={31} className="shrink-0" />
              <div className="min-w-0">
                <div className="font-display font-extrabold text-base sm:text-lg leading-tight">
                  Dompi Bot
                </div>
                <div className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] font-medium truncate">
                  @dompi25_bot · {userEmail || 'tersambung'}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#12243A] border border-[#0F1B2D] text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#34D3A5]" />
              <span>Online</span>
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 p-4 sm:p-5 chat-scroll bg-white dark:bg-[#12243A]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[78%] p-4 text-xs sm:text-sm leading-relaxed animate-pop ${
                  msg.sender === 'user'
                    ? 'bg-[#16324F] text-[#F3FAF6] border-2 border-[#0F1B2D] rounded-[18px_18px_4px_18px] shadow-brutal font-medium'
                    : msg.isError
                    ? 'bg-[#FFE8E6] border-2 border-[#0F1B2D] text-[#0F1B2D] rounded-[18px_18px_18px_4px] shadow-brutal-sm'
                    : 'bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] text-[#0F1B2D] dark:text-[#F3FAF6] rounded-[18px_18px_18px_4px] shadow-brutal'
                }`}
              >
                {msg.sender === 'assistant' && (() => {
                  const badge = getActionBadge(msg.action || msg.actionType)
                  if (!badge) return null
                  const BadgeIcon = badge.icon
                  return (
                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-dashed border-[#19A98A]/50">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full border border-[#0F1B2D] tracking-wider ${badge.color}`}
                      >
                        <BadgeIcon className="w-3 h-3 stroke-[3]" />
                        <span>{badge.label}</span>
                      </span>
                      <span className="text-xs text-[#4A5B6B] dark:text-[#9BB4CC] font-bold font-display">
                        Dompi
                      </span>
                    </div>
                  )
                })()}

                <div className="font-medium text-xs sm:text-sm leading-relaxed">
                  {renderFormattedChatMessage(msg.text)}
                </div>

                {msg.affectedTransactions && msg.affectedTransactions.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {msg.affectedTransactions.map((trx, idx) => (
                      <div
                        key={trx.id || idx}
                        className="p-3 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border-[1.5px] border-dashed border-[#19A98A] space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="flex items-center gap-1.5 truncate max-w-[200px] sm:max-w-xs">
                            {trx.tipe === 'Pengeluaran' ? (
                              <TrendingDown className="w-3.5 h-3.5 text-[#FF7A70] shrink-0" />
                            ) : (
                              <TrendingUp className="w-3.5 h-3.5 text-[#19A98A] shrink-0" />
                            )}
                            <span className="truncate">{trx.deskripsi}</span>
                          </span>
                          <span
                            className={`font-display font-extrabold tabular-nums shrink-0 ml-2 ${
                              trx.tipe === 'Pengeluaran'
                                ? 'text-[#0F1B2D] dark:text-[#F3FAF6]'
                                : 'text-[#0E7C66] dark:text-[#34D3A5]'
                            }`}
                          >
                            {trx.tipe === 'Pemasukan' ? '+' : '-'}Rp
                            {Number(trx.nominal).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[#4A5B6B] dark:text-[#9BB4CC] text-[11px] font-medium">
                          <span>{trx.kategori}</span>
                          <span>•</span>
                          <span>{trx.dompet || 'Cash'}</span>
                          <span>•</span>
                          <span>{trx.tanggal}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : msg.affectedTransaction ? (
                  <div className="mt-3 p-3 rounded-xl bg-[#F3FAF6] dark:bg-[#0B1522] border-[1.5px] border-dashed border-[#19A98A] space-y-1 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1.5 truncate max-w-[200px] sm:max-w-xs">
                        {msg.affectedTransaction.tipe === 'Pengeluaran' ? (
                          <TrendingDown className="w-3.5 h-3.5 text-[#FF7A70] shrink-0" />
                        ) : (
                          <TrendingUp className="w-3.5 h-3.5 text-[#19A98A] shrink-0" />
                        )}
                        <span className="truncate">{msg.affectedTransaction.deskripsi}</span>
                      </span>
                      <span
                        className={`font-display font-extrabold tabular-nums shrink-0 ml-2 ${
                          msg.affectedTransaction.tipe === 'Pengeluaran'
                            ? 'text-[#0F1B2D] dark:text-[#F3FAF6]'
                            : 'text-[#0E7C66] dark:text-[#34D3A5]'
                        }`}
                      >
                        {msg.affectedTransaction.tipe === 'Pemasukan' ? '+' : '-'}Rp
                        {Number(msg.affectedTransaction.nominal).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#4A5B6B] dark:text-[#9BB4CC] text-[11px] font-medium">
                      <span>{msg.affectedTransaction.kategori}</span>
                      <span>•</span>
                      <span>{msg.affectedTransaction.dompet || 'Cash'}</span>
                      <span>•</span>
                      <span>{msg.affectedTransaction.tanggal}</span>
                    </div>
                  </div>
                ) : null}

                {msg.timestamp && (
                  <div
                    suppressHydrationWarning
                    className={`text-[10px] mt-2 text-right font-display font-bold ${
                      msg.sender === 'user' ? 'text-[#D9F3EA]/70' : 'text-[#4A5B6B] dark:text-[#9BB4CC]'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-xs font-display font-bold bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] px-4 py-3 rounded-2xl rounded-tl-xs shadow-brutal max-w-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F2B544] border border-[#0F1B2D] animate-bounce" />
                <span
                  className="w-2 h-2 rounded-full bg-[#34D3A5] border border-[#0F1B2D] animate-bounce"
                  style={{ animationDelay: '150ms' }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-[#16324F] border border-[#0F1B2D] animate-bounce"
                  style={{ animationDelay: '300ms' }}
                />
              </div>
              <span>Dompi sedang memproses…</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Suggestions + Input inside the card */}
        <div className="p-3.5 sm:p-4 border-t-2 border-[#0F1B2D] dark:border-[#2A4766] bg-[#F3FAF6] dark:bg-[#0B1522] space-y-3 shrink-0">
          {/* Suggestion Chips */}
          {messages.length <= 3 && !isLoading && (
            <div>
              <p className="text-[11px] font-display font-bold uppercase tracking-wider text-[#4A5B6B] dark:text-[#9BB4CC] mb-1.5">
                Contoh Perintah Cepat:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(promptText)}
                    className="text-[11px] font-display font-semibold bg-white dark:bg-[#12243A] hover:bg-[#F2B544] hover:text-[#0F1B2D] border border-[#0F1B2D]/40 hover:border-[#0F1B2D] px-2.5 py-1 rounded-full transition cursor-pointer text-left"
                  >
                    &ldquo;{promptText}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-[#FFE8E6] border-2 border-[#0F1B2D] text-[#0F1B2D] text-xs font-bold font-display flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="cursor-pointer font-black text-sm"
              >
                ×
              </button>
            </div>
          )}

          {/* Input Form Bar */}
          <div className="bg-white dark:bg-[#12243A] border-2 border-[#0F1B2D] dark:border-[#2A4766] rounded-full px-3 py-1.5 flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
              placeholder="Ketik santai: 'Tadi makan bakso 35rb pakai Cash'..."
              disabled={isLoading}
              className="flex-1 bg-transparent px-2 py-1.5 text-xs sm:text-sm text-[#0F1B2D] dark:text-[#F3FAF6] placeholder:text-[#4A5B6B] dark:placeholder:text-[#9BB4CC] outline-none disabled:opacity-50 font-medium"
            />
            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputValue.trim()}
              className="dompi-btn bg-[#34D3A5] hover:bg-[#19A98A] text-[#0F1B2D] font-display font-extrabold px-4 py-2 rounded-full disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer flex items-center gap-1.5"
              title="Kirim pesan"
              aria-label="Kirim pesan ke Dompi"
            >
              <span className="hidden sm:inline text-xs">Kirim</span>
              <Send className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
        </div>
      </div>
    </AppLayout>
  )
}
