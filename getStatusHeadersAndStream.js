const fs = require('node:fs');
const path = require('node:path');

function getStatusHeadersAndStream(req, filePathWithExtension) {
    let statusCode, headers, stream;

    const ext = path.extname(filePathWithExtension);

    let contentType;

    switch (ext) {
        case '.png':
            contentType = 'image/png';
            break;
        case '.jpg':
            contentType = 'image/jpeg';
            break;
        case '.mp4':
            contentType = 'video/mp4';
            break;
        case '.webp':
            contentType = 'image/webp';
            break;
    };

    const stats = fs.statSync(filePathWithExtension);
    const fileSize = stats.size;
    const range = req.headers.range;

    if (req.url === '/') {
        statusCode = 200;
        headers = {
            'Content-type': 'text/html',
        }
        stream = fs.opendir('./');
    } else if (range) {
        const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
        const start = parseInt(startStr);
        const end = endStr ? parseInt(endStr) : fileSize - 1;
        const chunkSize = end - start + 1;

        statusCode = 206;
        headers = {
            'Content-Type': contentType,
            'Content-range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunkSize,
        };
        stream = fs.createReadStream(filePathWithExtension, { start, end });
    } else {
        statusCode = 200;
        headers = {
            'Content-type': contentType,
            'Accept-Ranges': 'bytes',
            'Content-length': fileSize,
        };
        stream = fs.createReadStream(filePathWithExtension);
    }; 

    return { statusCode, headers, stream };
}

module.exports = getStatusHeadersAndStream;