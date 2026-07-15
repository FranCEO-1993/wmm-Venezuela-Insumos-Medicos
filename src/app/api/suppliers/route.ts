import { NextResponse } from 'next/server'
import { SUPPLIERS } from '@/lib/suppliers'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  
  // Pagination
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)))
  
  // Filters
  const search = searchParams.get('search')?.toLowerCase() || ''
  const chain = searchParams.get('chain')?.toLowerCase() || ''
  const verified = searchParams.get('verified') // 'true', 'false', or null
  const hours = searchParams.get('hours') // '24h', 'business', or null
  const lat = searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : null
  const lng = searchParams.get('lng') ? parseFloat(searchParams.get('lng')!) : null
  const radiusKm = searchParams.get('radius') ? parseFloat(searchParams.get('radius')!) : null
  const sort = searchParams.get('sort') || 'name' // 'name', 'distance', 'verified'
  
  let filtered = [...SUPPLIERS]
  
  // Text search
  if (search) {
    filtered = filtered.filter(s => 
      s.name.toLowerCase().includes(search) ||
      (s.chain || '').toLowerCase().includes(search) ||
      (s.address || '').toLowerCase().includes(search)
    )
  }
  
  // Chain filter
  if (chain) {
    filtered = filtered.filter(s => (s.chain || '').toLowerCase() === chain)
  }
  
  // Verified filter
  if (verified === 'true') {
    filtered = filtered.filter(s => s.is_verified === true)
  } else if (verified === 'false') {
    filtered = filtered.filter(s => s.is_verified !== true)
  }
  
  // Hours filter
  if (hours === '24h' || hours === 'business') {
    filtered = filtered.filter(s => s.hours === hours)
  }
  
  // Distance filter & sort
  let withDistance: Array<typeof filtered[0] & { distanceKm: number }> = []
  
  if (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) {
    const R = 6371
    const toRad = (deg: number) => deg * Math.PI / 180
    
    withDistance = filtered.map(s => {
      if (!s.lat || !s.lng) return { ...s, distanceKm: Infinity }
      const dLat = toRad(s.lat - lat)
      const dLon = toRad(s.lng - lng)
      const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat)) * Math.cos(toRad(s.lat)) * Math.sin(dLon/2)**2
      const distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
      return { ...s, distanceKm }
    })
    
    if (radiusKm !== null && !isNaN(radiusKm)) {
      withDistance = withDistance.filter(s => s.distanceKm <= radiusKm)
    }
    
    if (sort === 'distance') {
      withDistance.sort((a, b) => a.distanceKm - b.distanceKm)
    }
  } else if (sort === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name))
  } else if (sort === 'verified') {
    filtered.sort((a, b) => (b.is_verified ? 1 : 0) - (a.is_verified ? 1 : 0))
  }
  
  // Calculate stats AFTER filtering but BEFORE pagination
  const verifiedCount = filtered.filter(s => s.is_verified).length
  const chainCount = new Set(filtered.map(s => s.chain).filter(Boolean)).size

  const finalData = withDistance.length > 0 ? withDistance : filtered
  const total = finalData.length
  const totalPages = Math.ceil(total / limit)
  const start = (page - 1) * limit
  const paginated = finalData.slice(start, start + limit)
  
  return NextResponse.json({
    data: paginated,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
    stats: {
      verified: verifiedCount,
      chains: chainCount,
    },
    filters: { search, chain, verified, hours, sort }
  })
}
