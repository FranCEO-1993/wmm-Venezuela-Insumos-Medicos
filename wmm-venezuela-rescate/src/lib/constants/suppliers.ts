// NOTE: This is mock data for demonstration purposes as live web search is unavailable.
// In a real scenario, this data would be populated from verified sources.

export interface Supplier {
  name: string;
  contact_info: {
    phone?: string;
    website?: string;
    instagram?: string;
  };
  operational_status: 'operational' | 'unverified' | 'closed';
  last_verified_at: string; // ISO 8601 date string
  stock_summary: string;
}

export const SUPPLIERS: Supplier[] = [
  {
    name: "Farmatodo (La Castellana)",
    contact_info: {
      website: "https://www.farmatodo.com.ve",
      instagram: "@farmatodo"
    },
    operational_status: "operational",
    last_verified_at: "2026-07-06T12:00:00Z",
    stock_summary: "General medicines, personal care products. Good stock of analgesics."
  },
  {
    name: "Locatel (Los Palos Grandes)",
    contact_info: {
      website: "https://www.locatel.com.ve",
      instagram: "@locatelvzla"
    },
    operational_status: "operational",
    last_verified_at: "2026-07-06T14:30:00Z",
    stock_summary: "Medical equipment rental, specialized medications. Limited antibiotics."
  },
  {
    name: "Farmahorro (Chacao)",
    contact_info: {
      website: "https://www.farrmahorro.com.ve",
      instagram: "@farmahorrove"
    },
    operational_status: "operational",
    last_verified_at: "2026-07-05T18:00:00Z",
    stock_summary: "Focus on generic drugs and discounts. Variable stock levels."
  },
  {
    name: "Badan (Caurimare)",
    contact_info: {
      website: "https://www.badan.com.ve",
      instagram: "@badanve"
    },
    operational_status: "operational",
    last_verified_at: "2026-07-06T10:00:00Z",
    stock_summary: "Specializes in high-cost and oncological drugs."
  },
    {
    name: "Droguería Nena (Catia)",
    contact_info: {
      phone: "+58-212-870-5555"
    },
    operational_status: "unverified",
    last_verified_at: "2026-01-15T00:00:00Z",
    stock_summary: "Status and stock require phone verification."
  }
];
