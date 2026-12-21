import { createHmac, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { isIP, SocketAddress } from 'node:net'
import { join } from 'node:path'

function network(ip) {
  if (isIP(ip) === 4) return ip
  if (isIP(ip) !== 6) return null
  const address = new SocketAddress({ address: ip, family: 'ipv6' }).address
  if (address.startsWith('::ffff:') && isIP(address.slice(7)) === 4) return address.slice(7)
  // Treat temporary IPv6 addresses within one /64 as one network.
  const [left, right] = address.split('::')
  const head = left ? left.split(':') : []
  const tail = right ? right.split(':') : []
  return [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail].slice(0, 4).join(':')
}

export function drawHandler(req, res, secret, ip, environment) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Content-Type', 'application/json')
  const send = (status, body) => {
    res.statusCode = status
    res.end(JSON.stringify(body))
  }
  if (!['GET', 'POST'].includes(req.method)) return send(405, {})
  if (req.method === 'POST' && req.headers['x-coffee-draw'] !== '1') return send(403, {})
  if (!secret || secret.length < 32) return send(503, {})

  const mac = value => createHmac('sha256', secret)
    .update(`coffee-2026:${environment}:${value}`).digest()
  const sign = id => mac('ticket:' + id).subarray(0, 16).toString('base64url')
  const valid = token => {
    if (!/^[\w-]{22}\.[\w-]{22}$/.test(token)) return false
    return timingSafeEqual(Buffer.from(sign(token.slice(0, 22))), Buffer.from(token.slice(23)))
  }
  const won = id => {
    // Reject the incomplete final group of 100 to avoid modulo bias.
    for (let i = 0; ; i++) {
      const n = mac(`result:${id}:${i}`).readUInt32BE()
      if (n < 4_294_967_200) return n % 100 === 0
    }
  }
  const proof = req.headers['x-coffee-code']
  if (req.method === 'POST' && proof !== undefined) {
    return send(200, { valid: valid(proof) && won(proof.slice(0, 22)) })
  }

  const local = environment === 'local'
  const name = local ? 'coffee-local' : '__Host-coffee-2026-' + mac('cookie-name').subarray(0, 8).toString('hex')
  const cookie = req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(name + '='))
  let token = cookie?.slice(name.length + 1)
  if (cookie && !valid(token)) return send(403, {})
  if (!token) {
    if (req.method === 'GET') return send(200, { played: false })
    const key = network(ip)
    if (!key) return send(503, {})
    const id = mac('network:' + key).subarray(0, 16).toString('base64url')
    token = id + '.' + sign(id)
    res.setHeader('Set-Cookie', `${name}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${local ? '' : '; Secure'}`)
  }
  const winner = won(token.slice(0, 22))
  return send(200, { played: true, winner, code: winner ? token : undefined })
}

let buildKey
export default function coffee(req, res) {
  buildKey ??= readFileSync(join(process.cwd(), 'server/coffee.key'))
  drawHandler(req, res, buildKey, req.headers['x-vercel-forwarded-for'], process.env.VERCEL_ENV || 'production')
}
