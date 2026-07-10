-- Create the contacts table
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brokerage_id UUID NOT NULL REFERENCES brokerages(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_contacts_brokerage_id ON contacts(brokerage_id);
CREATE INDEX idx_contacts_email ON contacts(email);


-- Enable Row Level Security
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE OR REPLACE FUNCTION get_brokerage_id_for_uid()
RETURNS UUID AS $$
DECLARE
  brokerage_id_val UUID;
BEGIN
  SELECT brokerage_id INTO brokerage_id_val FROM users WHERE id = auth.uid();
  RETURN brokerage_id_val;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


CREATE POLICY "Users can manage contacts in their own brokerage" ON contacts
  FOR ALL
  USING (brokerage_id = get_brokerage_id_for_uid())
  WITH CHECK (brokerage_id = get_brokerage_id_for_uid());
