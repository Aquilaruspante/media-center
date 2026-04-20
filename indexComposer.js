const fs = require('node:fs');

function composeIndex() {
    const fileList = fs.readdirSync('./files', 'utf-8');
    let fileListString = ''

    for (let fileName of fileList) {
        const nameMinusExt = fileName.split('.')[0];
        fileListString += `<div><a href=${nameMinusExt}>${fileName}</a></div>`;
    }

    return fileListString;
}


module.exports = composeIndex;