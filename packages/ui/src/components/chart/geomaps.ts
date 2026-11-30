/**
 * Ambil GeoJSON peta untuk ECharts. Respons gagal (mis. 500 dari
 * /api/geomaps karena GEOJSON_MAPS_URL kosong) dilempar sebagai error,
 * bukan dikembalikan sebagai data: kalau body `{ error }` ikut diteruskan ke
 * `echarts.registerMap`, ECharts crash "Cannot read properties of null
 * (reading '0')" dan seluruh halaman dashboard ikut jatuh.
 */
export async function fetchGeoMap(url: string) {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Gagal memuat peta (${res.status}): ${url}`)
  }

  const data = await res.json()
  if (!isGeoJson(data)) {
    throw new Error(`Data peta tidak valid: ${url}`)
  }

  return data
}

export function isGeoJson(data: unknown): data is { features: unknown[] } {
  return (
    typeof data === 'object' &&
    data !== null &&
    Array.isArray((data as { features?: unknown }).features)
  )
}
