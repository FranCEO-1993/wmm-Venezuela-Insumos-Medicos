-- Create storage bucket for mission proofs
INSERT INTO storage.buckets (id, name, public)
VALUES ('mission-proofs', 'mission-proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Add RLS policies for the storage bucket
-- 1. Allow public read access to all files
CREATE POLICY "Public read access for mission proofs"
ON storage.objects FOR SELECT
USING ( bucket_id = 'mission-proofs' );

-- 2. Allow authenticated users to upload files
CREATE POLICY "Authenticated user upload for mission proofs"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'mission-proofs' );
