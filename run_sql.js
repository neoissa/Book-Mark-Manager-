const query = `
-- Drop existing policies just in case they were partially created
DROP POLICY IF EXISTS "Users can insert their own panels" ON panels;
DROP POLICY IF EXISTS "Users can update their own panels" ON panels;
DROP POLICY IF EXISTS "Users can insert their own tabs" ON tabs;
DROP POLICY IF EXISTS "Users can update their own tabs" ON tabs;
DROP POLICY IF EXISTS "Users can insert their own cities" ON cities;
DROP POLICY IF EXISTS "Users can update their own cities" ON cities;
DROP POLICY IF EXISTS "Users can insert their own news_sources" ON news_sources;
DROP POLICY IF EXISTS "Users can update their own news_sources" ON news_sources;

-- Recreate properly with INSERT and UPDATE scopes
CREATE POLICY "Users can insert their own panels" ON panels FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own panels" ON panels FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tabs" ON tabs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tabs" ON tabs FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cities" ON cities FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cities" ON cities FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own news_sources" ON news_sources FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own news_sources" ON news_sources FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
`;

fetch('https://api.supabase.com/v1/projects/jctzcsclxhsjnwzbsswx/query', {
    method: 'POST',
    headers: {
        'Authorization': 'Bearer sbp_cf8c1b3f9aeaec6cc11dd7a8bf1c5cbffd02d8cd',
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
}).then(async res => {
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Response:", text);
}).catch(console.error);
