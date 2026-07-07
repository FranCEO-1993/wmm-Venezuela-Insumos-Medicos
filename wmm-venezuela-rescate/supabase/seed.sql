-- Seed the suppliers table with initial mock data
-- NOTE: Run this after your initial migration.

INSERT INTO public.suppliers (name, contact_info, operational_status, last_verified_at, stock_summary)
VALUES
  (
    'Farmatodo (La Castellana)',
    '{"website": "https://www.farmatodo.com.ve", "instagram": "@farmatodo"}',
    'operational',
    '2026-07-06T12:00:00Z',
    'General medicines, personal care products. Good stock of analgesics.'
  ),
  (
    'Locatel (Los Palos Grandes)',
    '{"website": "https://www.locatel.com.ve", "instagram": "@locatelvzla"}',
    'operational',
    '2026-07-06T14:30:00Z',
    'Medical equipment rental, specialized medications. Limited antibiotics.'
  ),
  (
    'Farmahorro (Chacao)',
    '{"website": "https://www.farrmahorro.com.ve", "instagram": "@farmahorrove"}',
    'operational',
    '2026-07-05T18:00:00Z',
    'Focus on generic drugs and discounts. Variable stock levels.'
  ),
  (
    'Badan (Caurimare)',
    '{"website": "https://www.badan.com.ve", "instagram": "@badanve"}',
    'operational',
    '2026-07-06T10:00:00Z',
    'Specializes in high-cost and oncological drugs.'
  ),
  (
    'Droguería Nena (Catia)',
    '{"phone": "+58-212-870-5555"}',
    'unverified',
    '2026-01-15T00:00:00Z',
    'Status and stock require phone verification.'
  )
ON CONFLICT (name) DO NOTHING;
