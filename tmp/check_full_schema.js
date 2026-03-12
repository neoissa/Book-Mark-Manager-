const tables = ['bookmarks', 'folders', 'panels', 'tabs', 'todos'];
const projectRef = 'jctzcsclxhsjnwzbsswx';
const apiKey = 'sbp_cf8c1b3f9aeaec6cc11dd7a8bf1c5cbffd02d8cd';

const query = `
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name IN ('${tables.join("', '")}')
ORDER BY table_name, column_name;
`;

fetch(`https://api.supabase.com/v1/projects/${projectRef}/query`, {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
}).then(async res => {
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Response:", text);
}).catch(console.error);
