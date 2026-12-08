export function fakeToken(email: string, expiresAt: Date) {
  const header = btoa(JSON.stringify({ alg: 'HS256' }))
  const payload = btoa(JSON.stringify({ email, exp: Math.floor(expiresAt.getTime() / 1000) }))
  return `${header}.${payload}.signature`
}

export function hoursFromNow(hours: number) {
  return new Date(Date.now() + hours * 60 * 60 * 1000)
}
