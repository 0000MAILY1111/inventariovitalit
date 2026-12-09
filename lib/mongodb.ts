import 'server-only'
import { setServers } from 'node:dns'
import { MongoClient, type Db } from 'mongodb'

const dnsServers = process.env.MONGODB_DNS_SERVERS?.split(',').map((s) => s.trim()).filter(Boolean)
if (dnsServers?.length) setServers(dnsServers)

const g = globalThis as unknown as { _mongoClients?: Record<string, MongoClient> }

function realDb(): Db {
  const uri = process.env.MONGODB_URI || process.env.DATABASE_URL
  if (!uri) throw new Error('Falta DATABASE_URL (o MONGODB_URI) en las variables de entorno')
  const clients = (g._mongoClients ??= {})
  const client = (clients[uri] ??= new MongoClient(uri))
  return client.db(process.env.DB_NAME || 'inventariovitalit')
}

const inert: unknown = new Proxy(function () {}, {
  get: (_target, prop) => (prop === 'then' || typeof prop === 'symbol' ? undefined : inert),
  apply: () => inert,
})

export const db: Db = new Proxy({} as Db, {
  get(_target, prop) {
    if (prop === 'then' || typeof prop === 'symbol') return undefined
    if (process.env.NEXT_PHASE === 'phase-production-build') return inert
    const real = realDb()
    const value = Reflect.get(real, prop, real)
    return typeof value === 'function' ? value.bind(real) : value
  },
})

export async function getDb(): Promise<Db> {
  return db
}
