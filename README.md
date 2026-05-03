# Node.js Home Media Server

A home media server built from scratch using only Node.js native modules — no frameworks, no third-party dependencies.

## Purpose

This project was built to learn the fundamentals of Node.js and client-server architecture by implementing everything manually: HTTP request handling, file streaming, multipart form parsing, and range requests.

## Features

- Serve images and videos from a local directory
- Stream video with range request support (seek, instant playback)
- Upload multiple files simultaneously via browser form
- Auto-generated HTML index of available files
- In-memory file list cache, updated only on upload
- Path traversal protection

## What I learned

### HTTP from scratch
Built the server using `http.createServer` with no framework. Every request — routing, headers, status codes, redirects — is handled manually. This made HTTP tangible rather than abstract.

### File streaming and range requests
Initially served files by reading them into memory with `readFileSync` at startup. Through this project I learned:
- Why `readFileSync` at startup is fine (server isn't serving anyone yet)
- Why streaming large files is about RAM, not speed — `res` is already a stream, TCP chunking happens regardless
- Why video requires range request support: without it the browser can't seek or begin playback before the full download

The server parses the `Range` header, opens a read stream at the correct byte offset with `{ start, end }`, and responds with `206 Partial Content`.

### Multipart form parsing without libraries
File uploads use `enctype="multipart/form-data"`. Rather than using a library like `busboy`, I parsed the multipart body manually:

1. Collect request body chunks into a `Buffer`
2. Extract the boundary from the `Content-Type` header
3. Recursively split the buffer on the boundary to isolate each file
4. For each section, find `\r\n\r\n` to separate headers from binary data
5. Extract `filename` from the header section with a regex
6. Slice the file bytes and write to disk

This required understanding that a `Buffer` is just bytes — `indexOf` works on binary data the same way it works on strings, because strings are just byte sequences too.

### Async write queue
To avoid blocking the event loop on file writes while maintaining write order, uploads go through an async queue:

```js
async function processQueue(queue) {
    while (queue.length) {
        const fileToWrite = queue.shift();
        await fs.promises.writeFile(`./files/${fileToWrite.filename}`, fileToWrite.fileBuffer);
    }
}
```

`fs.promises.writeFile` delegates I/O to libuv's thread pool — the event loop stays free while the OS writes to disk. The queue ensures writes happen sequentially without blocking.

### In-memory caching
The file list is read from disk once at startup with `readdirSync` and cached in memory. It's only refreshed after a successful upload. This avoids a filesystem read on every request to `/`.

### Path traversal protection
User-supplied URLs are resolved with `path.resolve` before use. Since `path.resolve` evaluates `..` segments mathematically without touching the filesystem, the resulting absolute path can be checked against the `./files` base directory before any file is opened.

## Stack

- `node:http` — HTTP server
- `node:fs` — file I/O and streaming
- `node:path` — path manipulation and security
- `node:os` — local IP address for LAN access

## Usage

```bash
node server.js
```

Place media files in the `./files` directory. Open the displayed IP address on any device on the same network.
