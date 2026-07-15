// This service is intended for client-side use.
import type { Supplier } from '../../types';

interface FetchSuppliersParams {
  page?: number;
  limit?: number;
  search?: string;
  chain?: string;
  verified?: boolean;
  hours?: '24h' | 'business';
  lat?: number;
  lng?: number;
  radius?: number;
  sort?: 'name' | 'distance' | 'verified';
}

interface SuppliersResponse {
  data: Supplier[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  stats: {
    verified: number;
    chains: number;
  };
  filters: Record<string, unknown>;
}

const fetchSuppliers = async (params: FetchSuppliersParams = {}): Promise<SuppliersResponse> => {
  const searchParams = new URLSearchParams()
  if (params.page) searchParams.set('page', params.page.toString())
  if (params.limit) searchParams.set('limit', params.limit.toString())
  if (params.search) searchParams.set('search', params.search)
  if (params.chain) searchParams.set('chain', params.chain)
  if (params.verified !== undefined) searchParams.set('verified', params.verified.toString())
  if (params.hours) searchParams.set('hours', params.hours)
  if (params.lat !== undefined) searchParams.set('lat', params.lat.toString())
  if (params.lng !== undefined) searchParams.set('lng', params.lng.toString())
  if (params.radius !== undefined) searchParams.set('radius', params.radius.toString())
  if (params.sort) searchParams.set('sort', params.sort)

  const response = await fetch(`/api/suppliers?${searchParams.toString()}`)
  if (!response.ok) {
    throw new Error('Network response was not ok')
  }
  return response.json()
};

export { fetchSuppliers };
export type { FetchSuppliersParams, SuppliersResponse };
