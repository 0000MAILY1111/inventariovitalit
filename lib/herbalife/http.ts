import https from 'node:https'
import zlib from 'node:zlib'

export function httpGet(url: string, headers: Record<string, string>, timeoutMs = 20000, redirects = 3): Promise<string> {
  return new Promise((resolve, reject) => {
    let settled = false
    const done = (fn: () => void) => { if (!settled) { settled = true; fn() } }

    const req = https.get(url, { headers: { ...headers, 'Accept-Encoding': 'gzip, deflate, br', Connection: 'close' }, agent: false, timeout: timeoutMs }, (res) => {
      const status = res.statusCode ?? 0
      const location = res.headers.location
      if (status >= 300 && status < 400 && location && redirects > 0) {
        res.resume()
        done(() => resolve(httpGet(new URL(location, url).toString(), headers, timeoutMs, redirects - 1)))
        return
      }
      if (status < 200 || status >= 300) {
        res.resume()
        done(() => reject(new Error(`HTTP ${status}`)))
        return
      }

      const encoding = res.headers['content-encoding']
      const body = encoding === 'gzip' ? res.pipe(zlib.createGunzip())
        : encoding === 'br' ? res.pipe(zlib.createBrotliDecompress())
        : encoding === 'deflate' ? res.pipe(zlib.createInflate())
        : res
      const chunks: Buffer[] = []
      body.on('data', (chunk: Buffer) => chunks.push(chunk))
      body.on('end', () => done(() => resolve(Buffer.concat(chunks).toString('utf8'))))
      body.on('error', (err) => done(() => reject(err)))
      res.on('error', (err) => done(() => reject(err)))
      res.on('close', () => { if (!res.complete) done(() => reject(new Error('Conexión cerrada antes de terminar la respuesta'))) })
    })

    req.on('timeout', () => req.destroy(new Error('Tiempo de espera agotado')))
    req.on('error', (err) => done(() => reject(err)))
  })
}
