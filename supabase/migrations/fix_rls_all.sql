-- Comprehensive RLS Policy Fix for All Tables
-- Run this in the Supabase SQL Editor if sync issues persist.

DO $$
DECLARE
    t text;
    tables text[] := ARRAY['bookmarks', 'folders', 'panels', 'tabs', 'dedicated_apps', 'cities', 'news_sources', 'todos'];
BEGIN
    FOREACH t IN ARRAY tables LOOP
        -- Enable RLS
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
        
        -- Drop existing policies
        EXECUTE format('DROP POLICY IF EXISTS "Users can insert their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can update their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can delete their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can select their own %s" ON %I;', t, t);
        
        -- Create policies
        EXECUTE format('CREATE POLICY "Users can insert their own %s" ON %I FOR INSERT WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can update their own %s" ON %I FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can delete their own %s" ON %I FOR DELETE USING (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can select their own %s" ON %I FOR SELECT USING (auth.uid() = user_id);', t, t);
    END LOOP;
END $$;
