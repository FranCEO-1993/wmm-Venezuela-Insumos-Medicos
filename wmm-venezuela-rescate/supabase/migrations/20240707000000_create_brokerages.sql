-- Initial migration: create brokerages table
CREATE TABLE "public"."brokerages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "name" "text" NOT NULL,
    "owner_id" "uuid" NOT NULL
);

ALTER TABLE "public"."brokerages" OWNER TO "postgres";

CREATE UNIQUE INDEX brokerages_pkey ON public.brokerages USING btree (id);

ALTER TABLE "public"."brokerages" ADD CONSTRAINT "brokerages_pkey" PRIMARY KEY USING INDEX "brokerages_pkey";

-- Enable Row Level Security
ALTER TABLE "public"."brokerages" ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Enable read access for members of the brokerage"
ON "public"."brokerages"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (auth.uid() IN (
  SELECT user_id FROM brokerage_users WHERE brokerage_id = id
));

CREATE POLICY "Enable insert for authenticated users"
ON "public"."brokerages"
AS PERMISSIVE FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = owner_id);
