const http = require('node:http');
const fs = require('node:fs');

const indexFile = fs.readFileSync('./index.html', 'utf-8');
const aboutFile = fs.readFileSync('./about.html', 'utf-8');
const contactFile = fs.readFileSync('./contact-me.html', 'utf-8');
const notFound404 = fs.readFileSync('./404.html', 'utf-8');


const server = http.createServer((req, res) => {
    console.log(req.method, res.statusCode, req.url);
    if (req.url !== '/' && req.url !== '/index' && req.url !== '/about' && req.url !== '/contact') res.end(notFound404);
    
    switch (req.url) {
        case '/':
            res.end(indexFile);
            break;
        case '/index':
            res.end(indexFile);
            break;
        case '/about':
            res.end(aboutFile);
            break;
        case '/contact':
            res.end(contactFile);
            break;
    }
})

server.listen(8080, () => {
    console.log('Server listening on port 8080');
});