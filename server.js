const express = require("express");
const { spawn } = require("child_process");
const WebSocket = require("ws");
const http = require("http");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

wss.on("connection", (ws) => {
    const shell = spawn("bash", [], {
        env: process.env,
        cwd: process.cwd(),
        shell: true
    });

    shell.stdout.on("data", (data) => {
        ws.send(data.toString());
    });

    shell.stderr.on("data", (data) => {
        ws.send(data.toString());
    });

    shell.on("close", () => {
        ws.close();
    });

    ws.on("message", (msg) => {
        shell.stdin.write(msg);
    });

    ws.on("close", () => {
        shell.kill();
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log("Terminal VM running on port " + PORT);
});
