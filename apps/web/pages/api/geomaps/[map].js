// Nama peta hanya slug (indonesia, aceh, west-java, ...). Tolak yang lain
// supaya parameter tidak bisa dipakai menembus path lain di bucket.
const MAP_NAME = /^[a-z0-9-]+$/

export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { map } = req.query

  if (typeof map !== 'string' || !MAP_NAME.test(map)) {
    return res.status(400).json({ error: 'Invalid map name' })
  }

  // Diisi saat build (next.config.js `env`). Kosong berarti image dibangun
  // tanpa build-arg GEOJSON_MAPS_URL; beri pesan yang jelas, bukan 500 generik.
  const baseUrl = process.env.GEOJSON_MAPS_URL
  if (!baseUrl) {
    console.error('GEOJSON_MAPS_URL is not set at build time')
    return res.status(503).json({ error: 'Map source is not configured' })
  }

  try {
    const response = await fetch(`${baseUrl}/${map}.json`)

    if (!response.ok) {
      return res.status(404).json({ error: 'Map not found' })
    }

    const data = await response.json()
    // GeoJSON jarang berubah; biarkan browser dan proxy menyimpannya.
    res.setHeader('Cache-Control', 'public, max-age=86400')
    return res.status(200).json(data)
  } catch (error) {
    console.error('Error fetching map:', error)
    return res.status(500).json({ error: 'Failed to fetch map' })
  }
}
