const fs = require('fs');
const content = fs.readFileSync('extract.cjs', 'utf8');
const aTags = content.match(/<A HREF=/gi) || [];
console.log('A tags:', aTags.length);
const rawUrls = content.match(/https?:\/\/[^\s]+/g) || [];
console.log('Raw URLs:', rawUrls.length);
