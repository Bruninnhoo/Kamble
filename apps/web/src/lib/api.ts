/**
 * Cliente HTTP centralizado para a API Kamble.
 * Todas as chamadas de auth passam por aqui.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

// ── Tipos de resposta ──────────────────────────────────────────────────────

export interface AuthUser {
  id: string
  name: string
  email: string
  role: 'STUDENT' | 'TEACHER'
  createdAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface AuthResponse extends AuthTokens {
  user: AuthUser
}

export interface ApiError {
  message: string | string[]
  statusCode: number
  error?: string
}

// ── Helpers ────────────────────────────────────────────────────────────────

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await res.json()

  if (!res.ok) {
    const err = data as ApiError
    const msg = Array.isArray(err.message) ? err.message[0] : err.message
    throw new Error(msg ?? 'Erro inesperado')
  }

  return data as T
}

// ── Salvar / limpar sessão no localStorage ─────────────────────────────────

export function saveSession(data: AuthResponse) {
  localStorage.setItem('kamble_access_token', data.accessToken)
  localStorage.setItem('kamble_refresh_token', data.refreshToken)
  localStorage.setItem('kamble_user_id', data.user.id)
  localStorage.setItem('kamble_user_role', data.user.role)
  localStorage.setItem('kamble_user_name', data.user.name)
}

export function clearSession() {
  ;['kamble_access_token', 'kamble_refresh_token', 'kamble_user_id', 'kamble_user_role', 'kamble_user_name'].forEach(
    (k) => localStorage.removeItem(k),
  )
}

export function getAccessToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem('kamble_access_token') : null
}

export function getRefreshToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem('kamble_refresh_token') : null
}

// ── Renovação da sessão ────────────────────────────────────────────────────

/** Renova antes do vencimento, para não perder uma chamada no limite. */
const REFRESH_MARGIN_MS = 30_000

/** Instante de expiração do JWT em ms, ou null se não der para ler. */
function tokenExpiresAt(token: string): number | null {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '='))) as { exp?: number }
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

// O refresh token é rotativo: duas renovações ao mesmo tempo fariam a segunda falhar.
// Por isso, as chamadas simultâneas esperam a mesma renovação.
let refreshing: Promise<string | null> | null = null

/** Troca o refresh token por um novo par. Se falhar, encerra a sessão e leva ao login. */
export function refreshSession(): Promise<string | null> {
  refreshing ??= (async () => {
    const refreshToken = getRefreshToken()
    try {
      if (!refreshToken) throw new Error('Sem refresh token')
      const tokens = await post<AuthTokens>('/api/v1/auth/refresh', { refreshToken })
      localStorage.setItem('kamble_access_token', tokens.accessToken)
      localStorage.setItem('kamble_refresh_token', tokens.refreshToken)
      return tokens.accessToken
    } catch {
      clearSession()
      // Outside React there is no router; a full reload also drops the room and socket state
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/auth/login')
      return null
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

/** Access token válido, renovado antes se estiver perto de vencer. */
export async function getValidAccessToken(): Promise<string | null> {
  const token = getAccessToken()
  if (!token) return null
  const expiresAt = tokenExpiresAt(token)
  if (expiresAt !== null && expiresAt - Date.now() < REFRESH_MARGIN_MS) return refreshSession()
  return token
}

/** fetch com o access token. Num 401, renova a sessão uma vez e repete a chamada. */
async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const send = (token: string | null) =>
    fetch(`${BASE}${path}`, {
      ...init,
      headers: { ...init.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    })

  const token = await getValidAccessToken()
  const res = await send(token)
  if (res.status !== 401 || !token) return res

  const renewed = await refreshSession()
  return renewed ? send(renewed) : res
}

// ── Tipos de turmas ────────────────────────────────────────────────────────

export type EnglishLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export interface ClassData {
  id: string
  name: string
  teacherId: string
  level: EnglishLevel
  maxStudents: number
  status: string
  createdAt: string
  studentsCount?: number
  teacherName?: string
}

export interface CreateClassPayload {
  name: string
  level: EnglishLevel
  maxStudents?: number
}

// ── Helper autenticado ─────────────────────────────────────────────────────

async function authGet<T>(path: string): Promise<T> {
  const res = await authFetch(path)
  const data = await res.json()
  if (!res.ok) {
    const err = data as ApiError
    const msg = Array.isArray(err.message) ? err.message[0] : err.message
    throw new Error(msg ?? 'Erro inesperado')
  }
  return data as T
}

async function authPost<T>(path: string, body: unknown): Promise<T> {
  const res = await authFetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) {
    const err = data as ApiError
    const msg = Array.isArray(err.message) ? err.message[0] : err.message
    throw new Error(msg ?? 'Erro inesperado')
  }
  return data as T
}

// ── Endpoints de turmas ────────────────────────────────────────────────────

export const classesApi = {
  create: (payload: CreateClassPayload) =>
    authPost<ClassData>('/api/v1/classes', payload),

  myClasses: () =>
    authGet<ClassData[]>('/api/v1/classes/my'),

  enrolledClasses: () =>
    authGet<ClassData[]>('/api/v1/classes/enrolled'),

  findById: (id: string) =>
    authGet<ClassData>(`/api/v1/classes/${id}`),
}

// ── Tipos de sessões ───────────────────────────────────────────────────────

export type SessionStatus = 'SCHEDULED' | 'LIVE' | 'ENDED' | 'CANCELLED'

export interface SessionData {
  id: string
  classId: string
  teacherId: string
  scheduledAt: string
  startedAt: string | null
  endedAt: string | null
  status: SessionStatus
  recordingUrl: string | null
  createdAt: string
}

export interface CreateSessionPayload {
  classId: string
  scheduledAt: string // ISO 8601
}

async function authPatch<T>(path: string): Promise<T> {
  const res = await authFetch(path, { method: 'PATCH' })
  const data = await res.json()
  if (!res.ok) {
    const err = data as ApiError
    const msg = Array.isArray(err.message) ? err.message[0] : err.message
    throw new Error(msg ?? 'Erro inesperado')
  }
  return data as T
}

// ── Endpoints de sessões ───────────────────────────────────────────────────

export const sessionsApi = {
  create: (payload: CreateSessionPayload) =>
    authPost<SessionData>('/api/v1/sessions', payload),

  byClass: (classId: string) =>
    authGet<SessionData[]>(`/api/v1/classes/${classId}/sessions`),

  findById: (id: string) =>
    authGet<SessionData>(`/api/v1/sessions/${id}`),

  start: (id: string) =>
    authPatch<SessionData>(`/api/v1/sessions/${id}/start`),

  end: (id: string) =>
    authPatch<SessionData>(`/api/v1/sessions/${id}/end`),
}

// ── Livros ─────────────────────────────────────────────────────────────────

export interface BookData {
  id: string
  title: string
  createdAt: string
}

export const booksApi = {
  byClass: (classId: string) =>
    authGet<BookData[]>(`/api/v1/classes/${classId}/books`),

  upload: async (classId: string, file: File, title?: string) => {
    const form = new FormData()
    form.append('file', file)
    if (title) form.append('title', title)
    const res = await authFetch(`/api/v1/classes/${classId}/books`, { method: 'POST', body: form })
    const data = await res.json()
    if (!res.ok) {
      const err = data as ApiError
      throw new Error((Array.isArray(err.message) ? err.message[0] : err.message) ?? 'Erro inesperado')
    }
    return data as BookData
  },

  /** Fetches the PDF bytes with auth (the file route is not public). */
  file: async (classId: string, bookId: string) => {
    const res = await authFetch(`/api/v1/classes/${classId}/books/${bookId}/file`)
    if (!res.ok) throw new Error('Não foi possível carregar o livro')
    return res.arrayBuffer()
  },
}

// ── Endpoints de autenticação ──────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    post<AuthResponse>('/api/v1/auth/login', { email, password }),

  register: (name: string, email: string, password: string, role: 'STUDENT' | 'TEACHER') =>
    post<AuthResponse>('/api/v1/auth/register', { name, email, password, role }),

  logout: async (refreshToken: string) => {
    await post('/api/v1/auth/logout', { refreshToken })
    clearSession()
  },
}
