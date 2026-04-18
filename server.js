const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const server = http.createServer((req, res) => {
    console.log(req.method, res.statusCode, req.url); //logger

    if (req.url !== '/favicon.ico') {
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
        
        // stream the readable stream to the response stream
        // if the source doesn't produce a stream return 404
        const stream = fs.createReadStream(filePathWithExtension)
        const ext = path.extname(filePathWithExtension);

        contentType = ext === '.png' ? 'image/png' : 'video/mp4';
        stream.on('error', () => {
            return res.end('404 Not Found');
        })
        res.writeHead(200, { 'Content-Type': contentType });
        stream.pipe(res);
    };
});

const interfaces = os.networkInterfaces()
const ip = interfaces.eno1[0].address;

server.listen(8080, '0.0.0.0', () => {
    console.log('Server listening on port 8080');
    console.log('Connect to:', ip);
});