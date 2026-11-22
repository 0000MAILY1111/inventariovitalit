require('dotenv').config()
// Tu DNS local rechaza consultas SRV (mongodb+srv); se usa DNS público solo en este script.
require('node:dns').setServers(['8.8.8.8', '1.1.1.1'])
const { MongoClient } = require('mongodb')

// Crea (si no existen) las dos colecciones con validación e índices.
// Es idempotente: se puede ejecutar varias veces sin duplicar nada.
//   productos        -> inventario limpio (stock y precios propios)
//   precios_scraping -> precios encontrados por scraping, separados del inventario

const uri = process.env.MONGODB_URI || process.env.DATABASE_URL
if (!uri) throw new Error('Falta DATABASE_URL (o MONGODB_URI) en .env')

const COLLECTIONS = {
  productos: {
    required: ['sku', 'nombre', 'stock', 'precio_compra', 'precio_venta'],
    properties: {
      sku: { bsonType: 'string' },
      nombre: { bsonType: 'string' },
      stock: { bsonType: ['int', 'long', 'double'], minimum: 0 },
      precio_compra: { bsonType: ['int', 'long', 'double', 'decimal'], minimum: 0 },
      precio_venta: { bsonType: ['int', 'long', 'double', 'decimal'], minimum: 0 },
    },
    indexes: [[{ sku: 1 }, { unique: true }]],
  },
  precios_scraping: {
    required: ['sku', 'precio', 'fuente', 'fecha'],
    properties: {
      sku: { bsonType: 'string' },
      precio: { bsonType: ['int', 'long', 'double', 'decimal'], minimum: 0 },
      fuente: { bsonType: 'string' },
      fecha: { bsonType: 'date' },
    },
    // historial: varios precios por SKU a lo largo del tiempo
    indexes: [[{ sku: 1, fecha: -1 }], [{ sku: 1, fuente: 1, fecha: -1 }]],
  },
}

const client = new MongoClient(uri)

async function main() {
  await client.connect()
  const db = client.db(process.env.DB_NAME || 'inventariovitalit')
  console.log('Conectado a la base:', db.databaseName)

  const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name))

  for (const [name, { required, properties, indexes }] of Object.entries(COLLECTIONS)) {
    const validator = { $jsonSchema: { bsonType: 'object', required, properties } }
    if (existing.has(name)) await db.command({ collMod: name, validator })
    else await db.createCollection(name, { validator })
    for (const [keys, opts] of indexes) await db.collection(name).createIndex(keys, opts)
    console.log(`✔ ${name}`)
  }

  // Datos de ejemplo (upsert por SKU)
  await db.collection('productos').updateOne(
    { sku: 'H001' },
    { $set: { nombre: 'Formula 1', stock: 10, precio_compra: 180, precio_venta: 260 } },
    { upsert: true },
  )
  await db.collection('precios_scraping').insertOne({ sku: 'H001', precio: 275, fuente: 'ejemplo', fecha: new Date() })

  console.log(await db.collection('productos').find().toArray())
  console.log(await db.collection('precios_scraping').find().toArray())
}

main().finally(() => client.close())
