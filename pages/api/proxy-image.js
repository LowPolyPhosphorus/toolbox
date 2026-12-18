export default async function handler(req, res) {
  const url = String(req.query.url || '')
  let parsed
  try {
    parsed = new URL(url)
  } catch {
    return res.status(400).send('Invalid url')
  }

  const allowed = [
    'cdn.hackclub.com',
    'assets.hackclub.com',
    'hc-cdn.hel1.your-objectstorage.com'
  ]
  if (!allowed.includes(parsed.hostname)) {
    return res.status(400).send('Host not allowed')
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: { 'User-Agent': 'hackclub-toolbox-image-proxy' }
    })
    if (!upstream.ok) return res.status(upstream.status).send('Upstream error')
    const contentType =
      upstream.headers.get('content-type') || 'application/octet-stream'
    const buf = Buffer.from(await upstream.arrayBuffer())
    res.setHeader('Content-Type', contentType)
    res.setHeader(
      'Cache-Control',
      'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800'
    )
    res.status(200).send(buf)
  } catch (e) {
    res.status(500).send('Proxy error')
  }
}
