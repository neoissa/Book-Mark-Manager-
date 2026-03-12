const tables = ['bookmarks', 'folders', 'panels', 'tabs', 'dedicated_apps', 'cities', 'news_sources', 'todos'];
const policies = tables.flatMap(table => [
    `DROP POLICY IF EXISTS "Users can insert their own ${table}" ON ${table};`,
    `DROP POLICY IF EXISTS "Users can update their own ${table}" ON ${table};`,
    `DROP POLICY IF EXISTS "Users can delete their own ${table}" ON ${table};`,
    `DROP POLICY IF EXISTS "Users can select their own ${table}" ON ${table};`,
    `CREATE POLICY "Users can insert their own ${table}" ON ${table} FOR INSERT WITH CHECK (auth.uid() = user_id);`,
    `CREATE POLICY "Users can update their own ${table}" ON ${table} FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);`,
    `CREATE POLICY "Users can delete their own ${table}" ON ${table} FOR DELETE USING (auth.uid() = user_id);`,
    `CREATE POLICY "Users can select their own ${table}" ON ${table} FOR SELECT USING (auth.uid() = user_id);`
]);

const query = `
-- ENABLE RLS on all tables
${tables.map(t => `ALTER TABLE ${t} ENABLE ROW LEVEL SECURITY;`).join('\n')}

-- RECREATE POLICIES
${policies.join('\n')}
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
