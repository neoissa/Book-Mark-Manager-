-- CRITICAL SYNC FIX: Enable Realtime for all tables
-- Run this in your Supabase SQL Editor (https://app.supabase.com/project/jctzcsclxhsjnwzbsswx/sql)

-- 1. Enable Realtime for the tables
ALTER publication supabase_realtime ADD TABLE bookmarks;
ALTER publication supabase_realtime ADD TABLE folders;
ALTER publication supabase_realtime ADD TABLE panels;
ALTER publication supabase_realtime ADD TABLE tabs;
ALTER publication supabase_realtime ADD TABLE dedicated_apps;
ALTER publication supabase_realtime ADD TABLE cities;
ALTER publication supabase_realtime ADD TABLE news_sources;
ALTER publication supabase_realtime ADD TABLE todos;

-- 2. Ensure we get full data in the events (especially for deletions)
ALTER TABLE bookmarks REPLICA IDENTITY FULL;
ALTER TABLE folders REPLICA IDENTITY FULL;
ALTER TABLE panels REPLICA IDENTITY FULL;
ALTER TABLE tabs REPLICA IDENTITY FULL;
ALTER TABLE dedicated_apps REPLICA IDENTITY FULL;
ALTER TABLE cities REPLICA IDENTITY FULL;
ALTER TABLE news_sources REPLICA IDENTITY FULL;
ALTER TABLE todos REPLICA IDENTITY FULL;

-- 3. Verify all RLS policies are correct
DO $$
DECLARE
    t text;
    tables text[] := ARRAY['bookmarks', 'folders', 'panels', 'tabs', 'dedicated_apps', 'cities', 'news_sources', 'todos'];
BEGIN
    FOREACH t IN ARRAY tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can insert their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can update their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can delete their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can select their own %s" ON %I;', t, t);
        
        EXECUTE format('CREATE POLICY "Users can insert their own %s" ON %I FOR INSERT WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can update their own %s" ON %I FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can delete their own %s" ON %I FOR DELETE USING (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can select their own %s" ON %I FOR SELECT USING (auth.uid() = user_id);', t, t);
    END LOOP;
END $$;
