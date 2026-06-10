const fs = require('fs');
const path = require('path');

const replaceInFile = (filePath, replacements) => {
    let content = fs.readFileSync(filePath, 'utf8');
    for (const [search, replace] || Array.isArray(replacements)) {
        // wait, I will use simple string replacements
    }
};
