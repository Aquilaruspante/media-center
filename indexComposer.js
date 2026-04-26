const fs = require('node:fs');

function composeIndex() {
    const fileList = fs.readdirSync('./files', 'utf-8');
    let fileListString = `
        <!DOCTYPE html>
            <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <link rel="stylesheet" href="style.css">
                    <title>Document</title>
                </head>
                <body>
                
    `

    for (let fileName of fileList) {
        const nameMinusExt = fileName.split('.')[0];
        fileListString += `<div><a href=${nameMinusExt}>${fileName}</a></div>`;
    }

    fileListString += `
                <form action="/" method="POST" enctype="multipart/form-data">
                    <label for="file">Add file</label>
                    <input type="file" name="fileLoader" id="file" multiple>
                    <button type="submit">Upload</button>
                </form>
            </body>
        </html>
    `

    return fileListString;
}


module.exports = composeIndex;