import os

import dns.resolver
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

# Tu DNS local rechaza consultas SRV (mongodb+srv); se usa DNS público solo en este script.
dns.resolver.default_resolver = dns.resolver.Resolver(configure=False)
dns.resolver.default_resolver.nameservers = ["8.8.8.8", "1.1.1.1"]

# Tu .env usa DATABASE_URL (también acepta MONGODB_URI). DB_NAME es opcional:
# si falta, se usa la base indicada en la URI o "inventariovitalit".
uri = os.getenv("MONGODB_URI") or os.getenv("DATABASE_URL")
if not uri:
    raise SystemExit("Falta DATABASE_URL (o MONGODB_URI) en .env")

client = MongoClient(uri)
try:
    db = client[os.getenv("DB_NAME")] if os.getenv("DB_NAME") else client["inventariovitalit"]
    print("Conectado a la base:", db.name)
    productos = db["productos"]

    # upsert: se puede ejecutar varias veces sin duplicar
    productos.update_one({"sku": "H001"}, {"$set": {"nombre": "Formula 1", "stock": 10}}, upsert=True)
    print(list(productos.find()))
finally:
    client.close()
