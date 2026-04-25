/*
"I will build a LAN based streaming system using WebRTC for video transfer
and Node.js with WebSocket for signaling"*/

const http=require("http");
const fs=require("fs");// to communicate html files
const WebSocket=require("ws");////import ws libraries for biodirectional communication
const os = require("os");// for adding ip automatically

function getLocalIP() {
    const nets = os.networkInterfaces();
    for (let name of Object.keys(nets)) {
        for (let net of nets[name]) {
            if (net.family === "IPv4" && !net.internal) {
                return net.address;
            }
        }
    }
}
//creating request handling function thats help to establish server
function handleRequest(req,res){
if(req.url==="/sender"){
    res.writeHead(200,{"Content-Type":"text/html"});//http response header to browser
    res.end (fs.readFileSync("sender.html"));//read the content&&send to browser& ends the response
}
else if(req.url==="/receiver"){
res.writeHead(200,{"Content-Type":"text/html"});
    res.end (fs.readFileSync("receiver.html"));
}else if (req.url === "/") {

    const ip= getLocalIP();

    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(`
        <html>
        <head>
            <title>OKDriver</title>
        </head>
        <body style="text-align:center; font-family:Arial; background:#111; color:white; padding:20px;">

            <h1>OKDriver Camera Streaming</h1>

            <h3> Instructions </h3>

            <p>1. Connect mobile & laptop to same WiFi</p>
            <p>2. Scan QR in mobile browser to open Sender</p>
            <p>3. Open Receiver on laptop</p>
            <p>4. Start camera on mobile</p>

            <br>

            <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=http://${ip}:3000/sender" />

            <br><br>

            <a href="/receiver" style="display:inline-block; padding:15px; background:orange; color:black; text-decoration:none; border-radius:10px; font-weight:bold;">
                Open Receiver
            </a>

        </body>
        </html>
    `);
}
else{
    res.end("server is running...");

}
}

//creating server to establish bridge for html file
const server=http.createServer(handleRequest);
const wss=new WebSocket.Server({server});//attaching WebSocket server to http server on same port

wss.on("connection", (socket) => {
    socket.on("message", (message) => {
        wss.clients.forEach((client) => {
            if (client !== socket && client.readyState === WebSocket.OPEN) {
                client.send(message.toString());
            }
        });
    });
});

server.listen(3000,"0.0.0.0",() => {
    console.log("server running on port 3000");
});

