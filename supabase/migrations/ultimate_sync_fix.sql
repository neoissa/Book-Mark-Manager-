-- ULTIMATE SYNC FIX: Run this in the Supabase SQL Editor
-- This ensures all columns exist, RLS is active, and Realtime is configured correctly.

-- 1. Create tables if they don't exist and add missing columns
DO $$
BEGIN
    -- BOOKMARKS
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'bookmarks') THEN
        CREATE TABLE bookmarks (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS title text;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS url text;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS description text;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS folder uuid;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS favorite boolean DEFAULT false;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS last_opened timestamptz;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS open_count int DEFAULT 0;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS thumbnail_url text;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS auto_summary text;
    ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS profile_type text DEFAULT 'personal';

    -- FOLDERS
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'folders') THEN
        CREATE TABLE folders (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE folders ADD COLUMN IF NOT EXISTS name text;
    ALTER TABLE folders ADD COLUMN IF NOT EXISTS parent_id uuid;
    ALTER TABLE folders ADD COLUMN IF NOT EXISTS color text;
    ALTER TABLE folders ADD COLUMN IF NOT EXISTS icon text;
    ALTER TABLE folders ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
    ALTER TABLE folders ADD COLUMN IF NOT EXISTS profile_type text DEFAULT 'personal';

    -- PANELS
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'panels') THEN
        CREATE TABLE panels (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE panels ADD COLUMN IF NOT EXISTS type text;
    ALTER TABLE panels ADD COLUMN IF NOT EXISTS title text;
    ALTER TABLE panels ADD COLUMN IF NOT EXISTS "order" int;
    ALTER TABLE panels ADD COLUMN IF NOT EXISTS size text;
    ALTER TABLE panels ADD COLUMN IF NOT EXISTS settings jsonb DEFAULT '{}';
    ALTER TABLE panels ADD COLUMN IF NOT EXISTS profile_type text DEFAULT 'personal';

    -- TABS
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'tabs') THEN
        CREATE TABLE tabs (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE tabs ADD COLUMN IF NOT EXISTS name text;
    ALTER TABLE tabs ADD COLUMN IF NOT EXISTS url text;
    ALTER TABLE tabs ADD COLUMN IF NOT EXISTS icon text;
    ALTER TABLE tabs ADD COLUMN IF NOT EXISTS is_permanent boolean DEFAULT false;
    ALTER TABLE tabs ADD COLUMN IF NOT EXISTS "order" int;
    ALTER TABLE tabs ADD COLUMN IF NOT EXISTS profile_type text DEFAULT 'personal';

    -- TODOS
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'todos') THEN
        CREATE TABLE todos (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE todos ADD COLUMN IF NOT EXISTS text text;
    ALTER TABLE todos ADD COLUMN IF NOT EXISTS completed boolean DEFAULT false;
    ALTER TABLE todos ADD COLUMN IF NOT EXISTS profile_type text DEFAULT 'personal';

    -- DEDICATED APPS
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'dedicated_apps') THEN
        CREATE TABLE dedicated_apps (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE dedicated_apps ADD COLUMN IF NOT EXISTS name text;
    ALTER TABLE dedicated_apps ADD COLUMN IF NOT EXISTS url text;

    -- CITIES
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'cities') THEN
        CREATE TABLE cities (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE cities ADD COLUMN IF NOT EXISTS name text;
    ALTER TABLE cities ADD COLUMN IF NOT EXISTS country text;
    ALTER TABLE cities ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

    -- NEWS SOURCES
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'news_sources') THEN
        CREATE TABLE news_sources (id uuid PRIMARY KEY, user_id uuid REFERENCES auth.users NOT NULL, created_at timestamptz DEFAULT now());
    END IF;
    ALTER TABLE news_sources ADD COLUMN IF NOT EXISTS name text;
    ALTER TABLE news_sources ADD COLUMN IF NOT EXISTS url text;
    ALTER TABLE news_sources ADD COLUMN IF NOT EXISTS enabled boolean DEFAULT true;
    ALTER TABLE news_sources ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
END $$;

-- 2. Configure Realtime & Replica Identity
DROP PUBLICATION IF EXISTS supabase_realtime;
CREATE PUBLICATION supabase_realtime FOR TABLE 
    bookmarks, folders, panels, tabs, todos, dedicated_apps, cities, news_sources;

ALTER TABLE bookmarks REPLICA IDENTITY FULL;
ALTER TABLE folders REPLICA IDENTITY FULL;
ALTER TABLE panels REPLICA IDENTITY FULL;
ALTER TABLE tabs REPLICA IDENTITY FULL;
ALTER TABLE todos REPLICA IDENTITY FULL;
ALTER TABLE dedicated_apps REPLICA IDENTITY FULL;
ALTER TABLE cities REPLICA IDENTITY FULL;
ALTER TABLE news_sources REPLICA IDENTITY FULL;

-- 3. Standardized RLS Policies
DO $$
DECLARE
    t text;
    tables text[] := ARRAY['bookmarks', 'folders', 'panels', 'tabs', 'dedicated_apps', 'cities', 'news_sources', 'todos'];
BEGIN
    FOREACH t IN ARRAY tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
        
        -- Dropping with wildcards isn't easy in SQL, so we drop the standard names
        EXECUTE format('DROP POLICY IF EXISTS "Users can insert their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can update their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can delete their own %s" ON %I;', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Users can select their own %s" ON %I;', t, t);
        
        -- Create standard policies
        EXECUTE format('CREATE POLICY "Users can insert their own %s" ON %I FOR INSERT WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can update their own %s" ON %I FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can delete their own %s" ON %I FOR DELETE USING (auth.uid() = user_id);', t, t);
        EXECUTE format('CREATE POLICY "Users can select their own %s" ON %I FOR SELECT USING (auth.uid() = user_id);', t, t);
    END LOOP;
END $$;
