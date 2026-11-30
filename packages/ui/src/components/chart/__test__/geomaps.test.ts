import { fetchGeoMap, isGeoJson } from '../geomaps'

const mockFetch = (status: number, body: unknown) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  }) as unknown as typeof fetch
}

describe('fetchGeoMap', () => {
  it('returns GeoJSON on success', async () => {
    const geo = { type: 'FeatureCollection', features: [] }
    mockFetch(200, geo)

    await expect(fetchGeoMap('/api/geomaps/indonesia')).resolves.toEqual(geo)
  })

  it('throws instead of returning the error body on a 500', async () => {
    mockFetch(500, { error: 'Failed to fetch map' })

    await expect(fetchGeoMap('/api/geomaps/indonesia')).rejects.toThrow('500')
  })

  it('throws when the body is not GeoJSON', async () => {
    mockFetch(200, { error: 'nope' })

    await expect(fetchGeoMap('/api/geomaps/indonesia')).rejects.toThrow(
      'tidak valid'
    )
  })
})

describe('isGeoJson', () => {
  it('only accepts objects with a features array', () => {
    expect(isGeoJson({ features: [] })).toBe(true)
    expect(isGeoJson({ error: 'x' })).toBe(false)
    expect(isGeoJson(null)).toBe(false)
  })
})
