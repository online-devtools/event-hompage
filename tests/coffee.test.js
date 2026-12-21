import { expect, it } from 'vitest'
import { drawHandler } from '../api/coffee.js'

const key = 'unit-test-secret-only-for-coffee-draw'
function request(ip, headers = {}, method = 'POST', secret = key, env = 'test') {
  const res = {
    setHeader(name, value) { this[name] = value },
    end(body) { this.data = JSON.parse(body) },
  }
  drawHandler({ method, headers: { 'x-coffee-draw': '1', ...headers } }, res, secret, ip, env)
  return res
}

it('does not consume a draw on GET and restores the first result after changing networks', () => {
  expect(request('10.0.0.1', {}, 'GET').data).toEqual({ played: false })
  const first = request('10.0.0.1')
  expect(first.data).toEqual({ played: true, winner: false })
  expect(first['Set-Cookie']).toMatch(/HttpOnly; SameSite=Lax;.*Secure/)
  expect(first['Cache-Control']).toContain('no-store')
  const cookie = first['Set-Cookie'].split(';')[0]
  expect(request('10.0.0.88', { cookie }, 'GET').data).toEqual(first.data)
  expect(request('10.0.0.88', { cookie }).data).toEqual(first.data)
})

it('wins on one of the 100 equally likely outcomes', () => {
  // With the fixed test key these samples end in 799, 100 and 101.
  expect(request('10.0.0.62').data.winner).toBe(false)
  expect(request('10.0.0.59').data.winner).toBe(true)
  expect(request('10.0.0.4').data.winner).toBe(false)
})

it('ignores cookies from an older build without accepting its winning codes', () => {
  const first = request('10.0.0.88')
  const cookie = first['Set-Cookie'].split(';')[0]
  const nextKey = key + '-new'
  expect(request('10.0.0.88', { cookie }, 'GET', nextKey).data).toEqual({ played: false })
  expect(request('10.0.0.88', { 'x-coffee-code': first.data.code }, 'POST', nextKey).data.valid).toBe(false)
})

it('keeps a single ticket for retries, shared IPs and IPv6 privacy addresses', () => {
  const ticket = ip => request(ip)['Set-Cookie']
  expect(ticket('10.0.0.88')).toEqual(ticket('::ffff:10.0.0.88'))
  expect(ticket('2001:db8::1')).toEqual(ticket('2001:db8:0:0:1:2:3:4'))
  expect(request('10.0.0.88', { 'x-forwarded-for': '10.0.0.1' }).data).toEqual(request('10.0.0.88').data)
})

it('only verifies a genuine winning code from the same environment', () => {
  const { code } = request('10.0.0.88').data
  const verify = (value, env = 'test') => request('10.0.0.1', { 'x-coffee-code': value }, 'POST', key, env).data.valid
  expect(verify(code)).toBe(true)
  expect(verify(code, 'production')).toBe(false)
  expect(verify(code.slice(1))).toBe(false)
  expect(verify(request('10.0.0.1')['Set-Cookie'].split(';')[0].split('=')[1])).toBe(false)
})

it('rejects modified tickets, missing configuration and cross-site form posts', () => {
  const cookie = request('10.0.0.88')['Set-Cookie'].split(';')[0]
  const edit = cookie.slice(0, -1) + (cookie.endsWith('a') ? 'b' : 'a')
  expect(request('10.0.0.88', { cookie: edit }).statusCode).toBe(403)
  expect(request('10.0.0.1', { 'x-coffee-draw': '' }).statusCode).toBe(403)
  expect(request(undefined).statusCode).toBe(503)
  expect(request('10.0.0.1', {}, 'POST', '').statusCode).toBe(503)
})
