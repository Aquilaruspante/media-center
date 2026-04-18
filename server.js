const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const server = http.createServer((req, res) => {
    console.log(req.method, res.statusCode, req.url); //logger

    if (req.url !== '/favicon.ico' || req.url.startsWith('/.well-known')) {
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

        const ext = path.extname(filePathWithExtension);
        const contentType = ext === '.png' ? 'image/png' : 'video/mp4';

        const stats = fs.statSync(filePathWithExtension);
        const fileSize = stats.size;
        const range = req.headers.range;

        let statusCode, headers, stream;

        if (range) {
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
                
        stream.on('error', () => {
            return res.end('404 Not Found');
        })
        res.writeHead(statusCode, headers);
        stream.pipe(res);
    } else {
        return;
    }
});

const interfaces = os.networkInterfaces()
const ip = interfaces.eno1[0].address;

server.listen(8080, '0.0.0.0', () => {
    console.log('Server listening on port 8080');
    console.log('Connect to:', ip);
});