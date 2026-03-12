const query = `
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'bookmarks';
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
