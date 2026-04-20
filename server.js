const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const findFilePath = require('./findFilePath');
const getStatusHeadersAndStream = require('./getStatusHeadersAndStream');
const composeIndex = require('./indexComposer');

const server = http.createServer((req, res) => {
    if (req.url === '/favicon.ico' || req.url.startsWith('/.well-known')) return;

    if (req.url === '/') {
        res.writeHead(200, { 'Content-type': 'text/html' });
        res.end(composeIndex());
        return;
    }
    const filePathWithExtension = findFilePath(req, res);

    if (req.url !== '/' && !fs.existsSync(filePathWithExtension)) {
        console.log('here');
        res.writeHead(404);
        res.end('404 not found');
        return;
    }

    const { statusCode, headers, stream } = getStatusHeadersAndStream(req, filePathWithExtension);

    stream.on('error', () => {
        return res.end('404 Not Found');
    })
    console.log(req.method, statusCode, req.url); //logger
    res.writeHead(statusCode, headers);
    stream.pipe(res);
});

const interfaces = os.networkInterfaces()
const ip = interfaces.eno1[0].address;

server.listen(8080, '0.0.0.0', () => {
    console.log('Server listening on port 8080');
    console.log('Connect to:', ip);
});