/*
# Create MyPoli app state storage

1. New Tables
- `mypoli_app_state`
- `id` (text, primary key): identifies the single shared app state record.
- `payload` (jsonb, not null): stores the app data required to restore tasks, habits, profile, challenges, and display preferences.
- `updated_at` (timestamptz, not null): records the last successful state write.

2. Security
- Row level security is enabled.
- This app does not have sign-in, so the single-tenant state is intentionally readable and writable by `anon` and `authenticated`.
- Separate SELECT, INSERT, UPDATE, and DELETE policies are provided for the shared state record.
- Data API grants are limited to the CRUD operations used by the browser.

3. Important Notes
- The table is intentionally a single shared record because the app has no account flow.
- The browser still keeps a local fallback so the interface remains usable if the network is unavailable.
*/

CREATE TABLE IF NOT EXISTS mypoli_app_state (
  id text PRIMARY KEY,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE mypoli_app_state ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON mypoli_app_state TO anon, authenticated;

DROP POLICY IF EXISTS "Shared app state can be read" ON mypoli_app_state;
CREATE POLICY "Shared app state can be read"
ON mypoli_app_state FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Shared app state can be created" ON mypoli_app_state;
CREATE POLICY "Shared app state can be created"
ON mypoli_app_state FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Shared app state can be updated" ON mypoli_app_state;
CREATE POLICY "Shared app state can be updated"
ON mypoli_app_state FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Shared app state can be removed" ON mypoli_app_state;
CREATE POLICY "Shared app state can be removed"
ON mypoli_app_state FOR DELETE
TO anon, authenticated
USING (true);