import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const API = 'http://localhost:3001'

/** JWT-shaped token that expires `inMs` from now. Only the payload matters to the client. */
const tokenExpiringIn = (inMs: number, id = 'a') => {
  const payload = btoa(JSON.stringify({ sub: 'user-1', exp: Math.floor((Date.now() + inMs) / 1000) }))
  return `header.${payload.replace(/=+$/, '')}.${id}`
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const store = new Map<string, string>()
const fetchMock = vi.fn<typeof fetch>()
const assign = vi.fn()

beforeEach(() => {
  vi.resetModules()
  store.clear()
  fetchMock.mockReset()
  assign.mockReset()
  vi.stubGlobal('window', { location: { assign } })
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  })
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const loadApi = () => import('./api')
const calls = (path: string) => fetchMock.mock.calls.filter(([url]) => url === `${API}${path}`)
const authHeader = (call: Parameters<typeof fetch>) =>
  (call[1]?.headers as Record<string, string> | undefined)?.Authorization

describe('session renewal', () => {
  it('uses a valid access token without renewing', async () => {
    const access = tokenExpiringIn(10 * 60_000)
    store.set('kamble_access_token', access)
    fetchMock.mockResolvedValue(json(200, []))

    const { classesApi } = await loadApi()
    await classesApi.myClasses()

    expect(calls('/api/v1/auth/refresh')).toHaveLength(0)
    expect(authHeader(calls('/api/v1/classes/my')[0])).toBe(`Bearer ${access}`)
  })

  it('renews an access token about to expire before the call', async () => {
    const renewed = tokenExpiringIn(15 * 60_000, 'new')
    store.set('kamble_access_token', tokenExpiringIn(5_000))
    store.set('kamble_refresh_token', 'refresh-1')
    fetchMock.mockImplementation(async (url) =>
      url === `${API}/api/v1/auth/refresh`
        ? json(200, { accessToken: renewed, refreshToken: 'refresh-2', expiresIn: 900 })
        : json(200, []),
    )

    const { classesApi } = await loadApi()
    await classesApi.myClasses()

    expect(authHeader(calls('/api/v1/classes/my')[0])).toBe(`Bearer ${renewed}`)
    expect(store.get('kamble_access_token')).toBe(renewed)
    expect(store.get('kamble_refresh_token')).toBe('refresh-2')
  })

  it('renews once and repeats the call after a 401', async () => {
    const renewed = tokenExpiringIn(15 * 60_000, 'new')
    store.set('kamble_access_token', tokenExpiringIn(10 * 60_000, 'old'))
    store.set('kamble_refresh_token', 'refresh-1')
    fetchMock.mockImplementation(async (url, init) => {
      if (url === `${API}/api/v1/auth/refresh`) {
        return json(200, { accessToken: renewed, refreshToken: 'refresh-2', expiresIn: 900 })
      }
      const auth = (init?.headers as Record<string, string>).Authorization
      return auth === `Bearer ${renewed}` ? json(200, [{ id: 'class-1' }]) : json(401, { message: 'Unauthorized' })
    })

    const { classesApi } = await loadApi()
    await expect(classesApi.myClasses()).resolves.toEqual([{ id: 'class-1' }])
    expect(calls('/api/v1/classes/my')).toHaveLength(2)
  })

  it('shares one renewal between simultaneous calls', async () => {
    store.set('kamble_access_token', tokenExpiringIn(5_000))
    store.set('kamble_refresh_token', 'refresh-1')
    fetchMock.mockImplementation(async (url) =>
      url === `${API}/api/v1/auth/refresh`
        ? json(200, { accessToken: tokenExpiringIn(15 * 60_000), refreshToken: 'refresh-2', expiresIn: 900 })
        : json(200, []),
    )

    const { classesApi } = await loadApi()
    await Promise.all([classesApi.myClasses(), classesApi.enrolledClasses(), classesApi.findById('c')])

    expect(calls('/api/v1/auth/refresh')).toHaveLength(1)
  })

  it('ends the session and goes to login when renewal fails', async () => {
    store.set('kamble_access_token', tokenExpiringIn(5_000))
    store.set('kamble_refresh_token', 'expired')
    store.set('kamble_user_role', 'STUDENT')
    fetchMock.mockResolvedValue(json(401, { message: 'Refresh token inválido ou expirado' }))

    const { getValidAccessToken } = await loadApi()
    await expect(getValidAccessToken()).resolves.toBeNull()

    expect(store.size).toBe(0)
    expect(assign).toHaveBeenCalledWith('/auth/login')
  })
})
