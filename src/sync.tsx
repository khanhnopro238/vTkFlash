import type { User } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { computeStudentSummary } from './lib/stats'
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
  type RawSnapshotLike,
} from './lib/storage'
import { supabase } from './lib/supabase'
import { useStore } from './store'
import type { SharedDeckRecord, UserProfileRecord, UserRole } from './types'

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error'

interface Sync {
  configured: boolean
  schemaReady: boolean
  user: User | null
  role: UserRole
  students: UserProfileRecord[]
  status: SyncStatus
  lastSync: number | null
  error: string
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (email: string, password: string) => Promise<{ error?: string; needsConfirm?: boolean }>
  signOut: () => Promise<void>
  syncNow: () => void
  refreshClass: () => Promise<void>
  saveSharedDeck: (deck: Omit<SharedDeckRecord, 'owner_id' | 'updated_at'>) => Promise<string | null>
  deleteSharedDeck: (deckId: string) => Promise<string | null>
}

const SyncContext = createContext<Sync | null>(null)

function isMissingRelationErr(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null
  const msg = e?.message ?? ''
  return (
    e?.code === 'PGRST205' ||
    e?.code === '42P01' ||
    e?.code === '42883' ||
    /user_profiles|shared_decks|claim_teacher_if_none/i.test(msg)
  )
}

function describe(err: unknown): string {
  const e = err as { message?: string; code?: string } | null
  const msg = e?.message ?? String(err)
  if (e?.code === 'PGRST205' || e?.code === '42P01' || /user_data/.test(msg))
    return 'Chưa có bảng trên Supabase. Hãy chạy file supabase/schema.sql trong SQL Editor.'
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
  const { reload, setSharedDecks, decks, progress, log, profile } = useStore()
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<UserRole>('student')
  const [schemaReady, setSchemaReady] = useState(true)
  const [students, setStudents] = useState<UserProfileRecord[]>([])
  const [status, setStatus] = useState<SyncStatus>('idle')
  const [lastSync, setLastSync] = useState<number | null>(null)
  const [error, setError] = useState('')

  const userRef = useRef<User | null>(null)
  const reloadRef = useRef(reload)
  reloadRef.current = reload

  const summarySourceRef = useRef({ decks, progress, log, profile })
  summarySourceRef.current = { decks, progress, log, profile }

  const engine = useRef({ running: false, pending: false, lastJson: '', lastPull: 0, timer: 0 })

  const loadMultiUserContext = useCallback(
    async (u: User) => {
      if (!supabase) return
      try {
        // 1) Đảm bảo row trong user_profiles tồn tại
        const { profile: activeProf, decks: curDecks, progress: curProg, log: curLog } = summarySourceRef.current
        const allCards = curDecks.flatMap(d => d.cards)
        const summary = computeStudentSummary(allCards, curProg, curLog)

        const { data: existingProf, error: profErr } = await supabase
          .from('user_profiles')
          .select('user_id, role')
          .eq('user_id', u.id)
          .maybeSingle()

        if (profErr) {
          if (isMissingRelationErr(profErr)) {
            setSchemaReady(false)
            return
          }
          throw profErr
        }
        setSchemaReady(true)

        if (!existingProf) {
          await supabase.from('user_profiles').insert({
            user_id: u.id,
            email: u.email ?? '',
            display_name: activeProf.name || u.email?.split('@')[0] || 'Người học',
            role: 'student',
            track: activeProf.track,
            summary,
            updated_at: new Date().toISOString(),
          })
        } else {
          await supabase
            .from('user_profiles')
            .update({
              email: u.email ?? '',
              display_name: activeProf.name || u.email?.split('@')[0] || 'Người học',
              track: activeProf.track,
              summary,
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', u.id)
        }

        // 2) Tài khoản đầu tiên tự nhận quyền teacher nếu hệ thống chưa có teacher nào
        const { data: claimedRole, error: rpcErr } = await supabase.rpc('claim_teacher_if_none')
        const effectiveRole: UserRole =
          !rpcErr && (claimedRole === 'teacher' || claimedRole === 'student')
            ? claimedRole
            : existingProf?.role === 'teacher'
              ? 'teacher'
              : 'student'
        setRole(effectiveRole)

        // 3) Tải bộ từ giáo viên giao
        const { data: sharedRows, error: sharedErr } = await supabase
          .from('shared_decks')
          .select('*')
          .order('updated_at', { ascending: false })

        if (!sharedErr && Array.isArray(sharedRows)) {
          setSharedDecks(sharedRows as SharedDeckRecord[])
        }

        // 4) Nếu là giáo viên, tải danh sách học sinh
        if (effectiveRole === 'teacher') {
          const { data: studentRows, error: stErr } = await supabase
            .from('user_profiles')
            .select('*')
            .neq('user_id', u.id)
            .order('updated_at', { ascending: false })
          if (!stErr && Array.isArray(studentRows)) {
            setStudents(studentRows as UserProfileRecord[])
          }
        } else {
          setStudents([])
        }
      } catch (err) {
        if (isMissingRelationErr(err)) {
          setSchemaReady(false)
        }
      }
    },
    [setSharedDecks],
  )

  const sync = useCallback(
    async (force = false) => {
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
        const { data, error: fetchErr } = await supabase
          .from('user_data')
          .select('data')
          .eq('user_id', u.id)
          .maybeSingle()
        if (fetchErr) throw fetchErr
        const remote = (data?.data ?? null) as RawSnapshotLike | null
        const local = readSnapshot()
        const owner = load<string | null>(KEY.syncUser, null)

        let merged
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

        // Cập nhật hồ sơ lớp học & bộ từ chia sẻ
        await loadMultiUserContext(u)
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
    },
    [loadMultiUserContext],
  )

  useEffect(() => {
    if (!supabase) return
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      const prev = userRef.current
      userRef.current = u
      setUser(u)
      if (!u) {
        setStatus('idle')
        setRole('student')
        setStudents([])
        return
      }
      if (prev?.id !== u.id) {
        const owner = load<string | null>(KEY.syncUser, null)
        if (owner && owner !== u.id) {
          clearSyncedData()
          reloadRef.current()
        }
        engine.current.lastJson = ''
        setTimeout(() => void sync(true), 0)
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [sync])

  useEffect(
    () =>
      onStorageChange(() => {
        if (!userRef.current) return
        window.clearTimeout(engine.current.timer)
        engine.current.timer = window.setTimeout(() => void sync(), 2000)
      }),
    [sync],
  )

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
    setSharedDecks([])
    setStudents([])
    setRole('student')
    engine.current.lastJson = ''
    reloadRef.current()
    setLastSync(null)
  }, [sync, setSharedDecks])

  const syncNow = useCallback(() => void sync(true), [sync])

  const refreshClass = useCallback(async () => {
    if (userRef.current) await loadMultiUserContext(userRef.current)
  }, [loadMultiUserContext])

  const saveSharedDeck = useCallback(
    async (deck: Omit<SharedDeckRecord, 'owner_id' | 'updated_at'>): Promise<string | null> => {
      const u = userRef.current
      if (!supabase || !u) return 'Bạn cần đăng nhập để giao bài.'
      const payload = {
        ...deck,
        owner_id: u.id,
        updated_at: new Date().toISOString(),
      }
      const { error: err } = await supabase.from('shared_decks').upsert(payload)
      if (err) return describe(err)
      await loadMultiUserContext(u)
      return null
    },
    [loadMultiUserContext],
  )

  const deleteSharedDeck = useCallback(
    async (deckId: string): Promise<string | null> => {
      const u = userRef.current
      if (!supabase || !u) return 'Bạn cần đăng nhập.'
      const { error: err } = await supabase.from('shared_decks').delete().eq('id', deckId)
      if (err) return describe(err)
      await loadMultiUserContext(u)
      return null
    },
    [loadMultiUserContext],
  )

  const value: Sync = {
    configured: !!supabase,
    schemaReady,
    user,
    role,
    students,
    status,
    lastSync,
    error,
    signIn,
    signUp,
    signOut,
    syncNow,
    refreshClass,
    saveSharedDeck,
    deleteSharedDeck,
  }

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>
}

export function useSync() {
  const s = useContext(SyncContext)
  if (!s) throw new Error('useSync phải được dùng bên trong SyncProvider')
  return s
}
