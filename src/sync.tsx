import type { User } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  clearSyncedData,
  isPristine,
  KEY,
  load,
  mergeSnapshots,
  onStorageChange,
  readSnapshot,
  save,
  stableStringify,
  writeSnapshot,
  type Snapshot,
} from './lib/storage'
import { supabase } from './lib/supabase'
import { useStore } from './store'

/*
 * Đồng bộ với Supabase (bảng public.user_data, mỗi tài khoản một dòng chứa toàn bộ dữ liệu dạng JSON).
 * Mỗi lần đồng bộ: tải bản trên mạng → gộp với bản trên máy → lưu lại cả hai nơi nếu có khác biệt.
 * Đồng bộ khi: đăng nhập, mở lại tab, và 2 giây sau mỗi thay đổi.
 */

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error'

interface Sync {
  configured: boolean
  user: User | null
  status: SyncStatus
  lastSync: number | null
  error: string
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (email: string, password: string) => Promise<{ error?: string; needsConfirm?: boolean }>
  signOut: () => Promise<void>
  syncNow: () => void
}

const SyncContext = createContext<Sync | null>(null)

function describe(err: unknown): string {
  const e = err as { message?: string; code?: string } | null
  const msg = e?.message ?? String(err)
  if (e?.code === 'PGRST205' || e?.code === '42P01' || /user_data/.test(msg))
    return 'Chưa có bảng user_data trên Supabase. Hãy chạy file supabase/schema.sql trong SQL Editor.'
  if (/Failed to fetch|NetworkError|network/i.test(msg)) return 'Không kết nối được mạng, sẽ thử lại sau.'
  return msg
}

function authMessage(msg: string): string {
  if (/Invalid login credentials/i.test(msg)) return 'Sai email hoặc mật khẩu.'
  if (/Email not confirmed/i.test(msg)) return 'Email chưa được xác nhận. Hãy mở hộp thư và bấm link xác nhận.'
  if (/already registered|already exists/i.test(msg)) return 'Email này đã có tài khoản, hãy đăng nhập.'
  if (/Password should be at least/i.test(msg)) return 'Mật khẩu cần ít nhất 6 ký tự.'
  if (/rate limit/i.test(msg)) return 'Gửi quá nhiều yêu cầu, hãy đợi vài phút rồi thử lại.'
  if (/fetch|network/i.test(msg)) return 'Không kết nối được máy chủ. Kiểm tra mạng hoặc cấu hình Supabase.'
  return msg
}

export function SyncProvider({ children }: { children: ReactNode }) {
  const { reload } = useStore()
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<SyncStatus>('idle')
  const [lastSync, setLastSync] = useState<number | null>(null)
  const [error, setError] = useState('')
  const userRef = useRef<User | null>(null)
  const reloadRef = useRef(reload)
  reloadRef.current = reload
  const engine = useRef({ running: false, pending: false, lastJson: '', lastPull: 0, timer: 0 })

  const sync = useCallback(async (force = false) => {
    const u = userRef.current
    if (!supabase || !u) return
    const e = engine.current
    if (e.running) {
      e.pending = true
      return
    }
    if (!force && stableStringify(readSnapshot()) === e.lastJson) return
    e.running = true
    setStatus('syncing')
    try {
      const { data, error: fetchErr } = await supabase.from('user_data').select('data').eq('user_id', u.id).maybeSingle()
      if (fetchErr) throw fetchErr
      const remote = (data?.data ?? null) as Snapshot | null
      // Đọc bản trên máy SAU khi tải xong, để không mất thao tác vừa làm trong lúc chờ mạng
      const local = readSnapshot()
      const owner = load<string | null>(KEY.syncUser, null)
      let merged: Snapshot
      if (!remote?.v) merged = local
      else if (owner !== u.id && isPristine(local)) merged = mergeSnapshots(remote, remote)
      else merged = mergeSnapshots(remote, local)

      const mergedJson = stableStringify(merged)
      if (mergedJson !== stableStringify(local)) {
        writeSnapshot(merged)
        reloadRef.current()
      }
      if (!remote?.v || mergedJson !== stableStringify(mergeSnapshots(remote, remote))) {
        const { error: upErr } = await supabase
          .from('user_data')
          .upsert({ user_id: u.id, data: merged, updated_at: new Date().toISOString() })
        if (upErr) throw upErr
      }
      save(KEY.syncUser, u.id)
      e.lastJson = mergedJson
      e.lastPull = Date.now()
      setLastSync(Date.now())
      setStatus('synced')
      setError('')
    } catch (err) {
      setStatus('error')
      setError(describe(err))
    } finally {
      e.running = false
      if (e.pending) {
        e.pending = false
        void sync()
      }
    }
  }, [])

  // Theo dõi đăng nhập / đăng xuất
  useEffect(() => {
    if (!supabase) return
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      const prev = userRef.current
      userRef.current = u
      setUser(u)
      if (!u) {
        setStatus('idle')
        return
      }
      if (prev?.id !== u.id) {
        // Dữ liệu trên máy thuộc tài khoản khác → xoá trước khi tải dữ liệu của tài khoản này
        const owner = load<string | null>(KEY.syncUser, null)
        if (owner && owner !== u.id) {
          clearSyncedData()
          reloadRef.current()
        }
        engine.current.lastJson = ''
        // Không gọi Supabase trực tiếp trong callback này (khuyến cáo của supabase-js)
        setTimeout(() => void sync(true), 0)
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [sync])

  // Đồng bộ 2 giây sau mỗi thay đổi
  useEffect(
    () =>
      onStorageChange(() => {
        if (!userRef.current) return
        window.clearTimeout(engine.current.timer)
        engine.current.timer = window.setTimeout(() => void sync(), 2000)
      }),
    [sync],
  )

  // Mở lại tab → kéo dữ liệu mới; rời tab → đẩy ngay thay đổi đang chờ
  useEffect(() => {
    const onVisibility = () => {
      if (!userRef.current) return
      if (document.visibilityState === 'visible') {
        if (Date.now() - engine.current.lastPull > 15_000) void sync(true)
      } else {
        window.clearTimeout(engine.current.timer)
        void sync()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [sync])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return 'Chưa cấu hình Supabase.'
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    return err ? authMessage(err.message) : null
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Chưa cấu hình Supabase.' }
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin + window.location.pathname },
    })
    if (err) return { error: authMessage(err.message) }
    return { needsConfirm: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    window.clearTimeout(engine.current.timer)
    await sync()
    await supabase.auth.signOut()
    clearSyncedData()
    engine.current.lastJson = ''
    reloadRef.current()
    setLastSync(null)
  }, [sync])

  const syncNow = useCallback(() => void sync(true), [sync])

  const value: Sync = {
    configured: !!supabase,
    user,
    status,
    lastSync,
    error,
    signIn,
    signUp,
    signOut,
    syncNow,
  }
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>
}

export function useSync() {
  const s = useContext(SyncContext)
  if (!s) throw new Error('useSync phải được dùng bên trong SyncProvider')
  return s
}
