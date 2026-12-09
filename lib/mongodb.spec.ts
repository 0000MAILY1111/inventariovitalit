import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const collection = vi.fn((name: string) => ({ name }))
const dbFn = vi.fn((name: string) => ({ collection, databaseName: name }))
const MongoClient = vi.fn(function (this: Record<string, unknown>, uri: string) { this.uri = uri; this.db = dbFn })
vi.mock('mongodb', () => ({ MongoClient }))

const cargar = async () => (await import('./mongodb')).db

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  vi.stubEnv('MONGODB_URI', '')
  vi.stubEnv('DATABASE_URL', '')
  vi.stubEnv('DB_NAME', '')
  vi.stubEnv('MONGODB_DNS_SERVERS', '')
  delete (globalThis as { _mongoClients?: unknown })._mongoClients
})

afterEach(() => vi.unstubAllEnvs())

describe('db (conexión perezosa)', () => {
  it('importar el módulo sin variables de entorno no falla ni conecta (build en Netlify)', async () => {
    await expect(cargar()).resolves.toBeDefined()

    expect(MongoClient).not.toHaveBeenCalled()
  })

  it('al usar la base sin variables lanza un error claro', async () => {
    const db = await cargar()

    expect(() => db.collection('usuarios')).toThrow('Falta DATABASE_URL (o MONGODB_URI)')
  })

  it('usa MONGODB_URI antes que DATABASE_URL', async () => {
    vi.stubEnv('MONGODB_URI', 'mongodb://largo')
    vi.stubEnv('DATABASE_URL', 'mongodb+srv://corto')
    const db = await cargar()

    db.collection('usuarios')

    expect(MongoClient).toHaveBeenCalledWith('mongodb://largo')
  })

  it('usa DATABASE_URL si no hay MONGODB_URI y la base inventariovitalit por defecto', async () => {
    vi.stubEnv('DATABASE_URL', 'mongodb+srv://corto')
    const db = await cargar()

    db.collection('usuarios')

    expect(MongoClient).toHaveBeenCalledWith('mongodb+srv://corto')
    expect(dbFn).toHaveBeenCalledWith('inventariovitalit')
  })

  it('respeta DB_NAME', async () => {
    vi.stubEnv('DATABASE_URL', 'mongodb+srv://corto')
    vi.stubEnv('DB_NAME', 'otra')
    const db = await cargar()

    db.collection('usuarios')

    expect(dbFn).toHaveBeenCalledWith('otra')
  })

  it('durante el build de Next no conecta ni exige variables', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    vi.stubEnv('DATABASE_URL', 'mongodb+srv://corto')
    const db = await cargar()

    expect(() => db.collection('usuarios').createIndex({ a: 1 })).not.toThrow()
    expect(MongoClient).not.toHaveBeenCalled()
  })

  it('reutiliza el mismo cliente entre usos', async () => {
    vi.stubEnv('DATABASE_URL', 'mongodb+srv://corto')
    const db = await cargar()

    db.collection('a')
    db.collection('b')

    expect(MongoClient).toHaveBeenCalledTimes(1)
  })
})
