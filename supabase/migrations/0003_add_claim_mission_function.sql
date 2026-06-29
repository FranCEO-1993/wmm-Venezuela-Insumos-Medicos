-- Fix mission claim race condition
CREATE OR REPLACE FUNCTION claim_mission(mission_id_in BIGINT, angel_id_in TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  updated_rows INT;
BEGIN
  -- Atomically update the mission only if it is currently 'open'
  UPDATE public.missions
  SET
    status = 'active',
    "angelName" = angel_id_in -- NOTE: Using angelName to store the ID for now as per existing schema.
  WHERE id = mission_id_in AND status = 'open';

  -- Check if the update was successful
  GET DIAGNOSTICS updated_rows = ROW_COUNT;
  RETURN updated_rows > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
