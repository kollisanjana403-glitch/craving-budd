const http = require("http");

const server = http.createServer((req, res) => {
  res.end("Server Working");
});

server.listen(3000, () => {
  console.log("Running on 3000");
});