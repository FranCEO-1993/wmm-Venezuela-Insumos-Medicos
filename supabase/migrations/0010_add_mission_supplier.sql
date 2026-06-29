-- In supabase/migrations/NNNN_add_mission_supplier.sql

ALTER TABLE missions
ADD COLUMN supplier_id TEXT,
ADD COLUMN supplier_name TEXT;
