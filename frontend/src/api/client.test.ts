import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, TOKEN_STORAGE_KEY, apiFetch } from './client'

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('apiFetch', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends the stored token in the Authorization header', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'stored-token')
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([], 200))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/api/reservations')

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toContain('/api/reservations')
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer stored-token')
  })

  it('throws ApiError with status and detail from the ProblemDetail response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      jsonResponse({ status: 409, detail: 'Charger GC-LON-01 is already reserved at this time' }, 409)))

    const request = apiFetch('/api/reservations')

    await expect(request).rejects.toBeInstanceOf(ApiError)
    await expect(request).rejects.toMatchObject({
      status: 409,
      message: 'Charger GC-LON-01 is already reserved at this time',
    })
  })

  it('sends no Authorization header when the user is not logged in', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([], 200))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/api/chargers')

    const [, init] = fetchMock.mock.calls[0]
    expect(new Headers(init.headers).has('Authorization')).toBe(false)
  })

  it('sends a request body as JSON and returns the parsed response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: 1 }, 201))
    vi.stubGlobal('fetch', fetchMock)

    const result = await apiFetch('/api/reservations', { method: 'POST', body: JSON.stringify({ chargerId: 1 }) })

    const [, init] = fetchMock.mock.calls[0]
    expect(new Headers(init.headers).get('Content-Type')).toBe('application/json')
    expect(result).toEqual({ id: 1 })
  })

  it('throws a connection error when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(apiFetch('/api/chargers')).rejects.toMatchObject({
      status: 0,
      message: 'Cannot connect to the server',
    })
  })

  it('throws a generic error when the error response is not a ProblemDetail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Bad Gateway', { status: 502 })))

    await expect(apiFetch('/api/chargers')).rejects.toMatchObject({
      status: 502,
      message: 'Unexpected error occurred',
    })
  })
})
