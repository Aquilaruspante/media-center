const path = require('node:path');
const fs = require('node:fs');

function findExtension(filePath) {
    if (fs.existsSync(`${filePath}.png`)) {
        return `${filePath}.png`;
    } else if (fs.existsSync(`${filePath}.jpg`)) {
        return `${filePath}.jpg`;
    } else if (fs.existsSync(`${filePath}.mp4`)) {
        return `${filePath}.mp4`;
    }  else if (fs.existsSync(`${filePath}.webp`)) {
        return `${filePath}.webp`;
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

    const  filePathWithExtension = findExtension(filePath);

    return filePathWithExtension;
}

module.exports = findFilePath;