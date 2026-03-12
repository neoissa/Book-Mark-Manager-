-- CRITICAL SYNC FIX V2: Robust Realtime & Replica Identity
-- Run this in your Supabase SQL Editor: https://app.supabase.com/project/jctzcsclxhsjnwzbsswx/sql

-- 1. Ensure all tables have FULL replica identity (essential for robust deletion sync)
ALTER TABLE bookmarks REPLICA IDENTITY FULL;
ALTER TABLE folders REPLICA IDENTITY FULL;
ALTER TABLE panels REPLICA IDENTITY FULL;
ALTER TABLE tabs REPLICA IDENTITY FULL;
ALTER TABLE dedicated_apps REPLICA IDENTITY FULL;
ALTER TABLE cities REPLICA IDENTITY FULL;
ALTER TABLE news_sources REPLICA IDENTITY FULL;
ALTER TABLE todos REPLICA IDENTITY FULL;

-- 2. Force add all tables to the realtime publication
-- We drop and recreate to ensure a clean state
DROP PUBLICATION IF EXISTS supabase_realtime;
CREATE PUBLICATION supabase_realtime FOR TABLE 
    bookmarks, 
    folders, 
    panels, 
    tabs, 
    dedicated_apps, 
    cities, 
    news_sources, 
    todos;

-- 3. Verify RLS (Ensuring user_id based security is solid)
DO $$
DECLARE
    t text;
    tables text[] := ARRAY['bookmarks', 'folders', 'panels', 'tabs', 'dedicated_apps', 'cities', 'news_sources', 'todos'];
BEGIN
    FOREACH t IN ARRAY tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
        
        -- Cleanup old policies to avoid conflicts
        EXECUTE format('DROP POLICY IF EXISTS "Users can insert their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can update their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can delete their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can select their own %s" ON %I;', t, t);
        
        -- Apply standardized policies
        EXECUTE format('CREATE POLICY "Users can insert their own %s" ON %I FOR INSERT WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can update their own %s" ON %I FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can delete their own %s" ON %I FOR DELETE USING (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can select their own %s" ON %I FOR SELECT USING (auth.uid() = user_id);', t, t);
    END LOOP;
END $$;
