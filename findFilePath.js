const path = require('node:path');
const fs = require('node:fs');

function findFilePath(req, res) {
    // make sure every attempt to change directory is forbidden
    const base = path.resolve('./files');
    const filePath = path.resolve(`./files${req.url}`);

    if (!filePath.startsWith(base)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    // if the path doesn't match with a png then look for an mp4
    const  filePathWithExtension = fs.existsSync(`${filePath}.png`) ? `${filePath}.png` : `${filePath}.mp4`;

    if (!fs.existsSync(filePathWithExtension)) {
        res.writeHead(404);
        res.end('404 not found');
        return;
    }

    return filePathWithExtension;
}

module.exports = findFilePath;