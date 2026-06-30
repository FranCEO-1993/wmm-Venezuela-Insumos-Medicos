CREATE OR REPLACE FUNCTION get_mission_stats()
RETURNS TABLE (
  total_missions BIGINT,
  pending_missions BIGINT,
  active_missions BIGINT,
  completed_missions BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    count(*) AS total_missions,
    count(*) FILTER (WHERE status = 'pending') AS pending_missions,
    count(*) FILTER (WHERE status = 'active' OR status = 'en-route') AS active_missions,
    count(*) FILTER (WHERE status = 'completed') AS completed_missions
  FROM missions;
END;
$$ LANGUAGE plpgsql;
