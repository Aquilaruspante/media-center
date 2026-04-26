const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const findFilePath = require('./findFilePath');
const getStatusHeadersAndStream = require('./getStatusHeadersAndStream');
const composeIndex = require('./indexComposer');

const server = http.createServer((req, res) => {
    if (req.url === '/favicon.ico' || req.url.startsWith('/.well-known')) return;

    if (req.method === 'POST' && req.url === '/') {
        try {
            let body = [];
            req.on('data', (chunk) => {
                body.push(chunk);
            });
            req.on('end', () => {
                const buffer = Buffer.concat(body);
                const boundary = req.headers['content-type'].split('boundary=')[1];

                const headerSection = buffer.slice(0, buffer.indexOf('\r\n\r\n')).toString();
                const filename = headerSection.match(/filename="(.+?)"/)[1];

                const start = buffer.indexOf('\r\n\r\n') + 4;
                const end = buffer.lastIndexOf(`--${boundary}`) - 2;
                const fileBuffer = buffer.slice(start, end);

                fs.writeFileSync(`./files/${filename}`, fileBuffer);
                console.log(req.method, 200, req.url);
                res.writeHead(302, { Location: '/' });
                res.end();
            });
        } catch(e) {
            console.log(e);
        };
        return;
    };

    if (req.url === '/' && req.method !== 'POST') {
        try {
            res.writeHead(200, { 'Content-type': 'text/html' });
            res.end(composeIndex());
            console.log(req.method, 200, req.url);
        } catch (e) {
            console.log(e);
        };
        return;
    }

    const filePathWithExtension = findFilePath(req, res);

    if (req.url !== '/' && !fs.existsSync(filePathWithExtension)) {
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
    req.on('close', () => stream.destroy());
    stream.pipe(res);
});

server.setTimeout(5000);

const interfaces = os.networkInterfaces()
const ip = interfaces.eno1[0].address;

server.listen(8080, '0.0.0.0', () => {
    console.log('Server listening on port 8080');
    console.log('Connect to:', ip);
});