require('dotenv').config()
// Tu DNS local rechaza consultas SRV (mongodb+srv); se usa DNS público solo en este script.
require('node:dns').setServers(['8.8.8.8', '1.1.1.1'])
const { MongoClient } = require('mongodb')


const uri = process.env.MONGODB_URI || process.env.DATABASE_URL
if (!uri) throw new Error('Falta DATABASE_URL (o MONGODB_URI) en .env')

const client = new MongoClient(uri)

async function main() {
  await client.connect()
  const db = client.db(process.env.DB_NAME || 'inventariovitalit')
  console.log('Conectado a la base:', db.databaseName)
  const productos = db.collection('productos')

  // upsert: se puede ejecutar varias veces sin duplicar
  await productos.updateOne({ sku: 'H001' }, { $set: { nombre: 'Formula 1', stock: 10 } }, { upsert: true })
  console.log(await productos.find().toArray())
}

main().finally(() => client.close())
