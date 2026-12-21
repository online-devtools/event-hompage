import { randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'

// Generate once per build so every function instance uses the same signing key.
mkdirSync('server', { recursive: true })
writeFileSync('server/coffee.key', randomBytes(32), { mode: 0o600 })
