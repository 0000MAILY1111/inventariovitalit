import 'server-only'
import { setServers } from 'node:dns'
import { MongoClient, type Db } from 'mongodb'

setServers(['8.8.8.8', '1.1.1.1'])

const uri = process.env.MONGODB_URI || process.env.DATABASE_URL
if (!uri) throw new Error('Falta DATABASE_URL (o MONGODB_URI) en .env')


const g = globalThis as unknown as { _mongoClients?: Record<string, MongoClient> }
const clients = (g._mongoClients ??= {})
export const mongoClient = (clients[uri] ??= new MongoClient(uri))
export const db: Db = mongoClient.db(process.env.DB_NAME || 'inventariovitalit')

export async function getDb(): Promise<Db> {
  return db
}
