CREATE TABLE mission_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  template_name TEXT NOT NULL,
  items JSONB NOT NULL
);

ALTER TABLE mission_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to manage their own templates"
ON mission_templates
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_mission_templates_user_id ON mission_templates(user_id);
