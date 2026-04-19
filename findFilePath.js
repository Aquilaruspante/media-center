const path = require('node:path');
const fs = require('node:fs');

function findExtension(filePath) {
    if (fs.existsSync(`${filePath}.png`)) {
        console.log('png');
        return `${filePath}.png`;
    } else if ((fs.existsSync(`${filePath}.jpg`))) {
        return `${filePath}.jpg`;
    } else {
        return `${filePath}.mp4`;
    };
};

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
    const  filePathWithExtension = findExtension(filePath);
    console.log(filePathWithExtension);

    return filePathWithExtension;
}

module.exports = findFilePath;