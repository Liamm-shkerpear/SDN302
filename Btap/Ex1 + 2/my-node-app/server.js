const http = require('http'); // Import http module to create an HTTP server

const hostname = '127.0.0.1'; // Define the hostname
const port = 3000; // Define the port number

const server = http.createServer((req, res) => {
    res.statusCode = 200; // Set the response status code to 200 (OK)
    res.setHeader('Content-Type', 'text/plain'); // Set the response header to plain text
    res.end('Hello World\n'); // Send the response body "Hello World"
});

server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`); // Log the server URL to the console
})