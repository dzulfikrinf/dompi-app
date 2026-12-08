import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { executeFinancialAgent } from '@/lib/services/agent-chat-service'
import { ChatHistoryItem } from '@/lib/gemini'

export const dynamic = 'force-dynamic'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

function jsonWithCors(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS })
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.get('authorization') || ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  return match?.[1]?.trim() || null
}

function sanitizeHistory(raw: unknown): ChatHistoryItem[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (item): item is { role: 'user' | 'assistant'; text: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .slice(-10)
    .map((item) => ({ role: item.role, text: item.text.trim() }))
}

export async function POST(req: Request) {
  try {
    const token = extractBearerToken(req)
    if (!token) {
      return jsonWithCors(
        { success: false, error: 'Token autentikasi tidak ditemukan.' },
        401
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonWithCors(
        { success: false, error: 'Konfigurasi Supabase server belum lengkap.' },
        500
      )
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return jsonWithCors(
        { success: false, error: 'Sesi tidak valid atau sudah kedaluwarsa.' },
        401
      )
    }

    let body: { message?: unknown; history?: unknown }
    try {
      body = (await req.json()) as { message?: unknown; history?: unknown }
    } catch {
      return jsonWithCors(
        { success: false, error: 'Payload JSON tidak valid.' },
        400
      )
    }

    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (!message) {
      return jsonWithCors(
        { success: false, error: 'Pesan tidak boleh kosong.' },
        400
      )
    }

    const history = sanitizeHistory(body.history)
    const result = await executeFinancialAgent(message, {
      client: supabase,
      userId: user.id,
      history,
    })

    if (!result.success) {
      return jsonWithCors(
        {
          success: false,
          error: result.error || 'Gagal memproses pesan dengan asisten Dompi.',
        },
        400
      )
    }

    return jsonWithCors({
      success: true,
      reply: result.reply,
      actionType: result.actionType,
      affectedTransactions: result.affectedTransactions ?? [],
    })
  } catch (err) {
    console.error('Unexpected error in /api/mobile/chat:', err)
    return jsonWithCors(
      { success: false, error: 'Terjadi kesalahan sistem saat memproses pesan.' },
      500
    )
  }
}
