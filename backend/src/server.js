import "dotenv/config";import http from "node:http";import {Server} from "socket.io";import app from "./app.js";import {connectDatabase} from "./config/database.js";
const port=process.env.PORT||5000;const server=http.createServer(app);const origins=(process.env.CLIENT_ORIGINS||"http://localhost:5173").split(",").map(x=>x.trim());
export const io=new Server(server,{cors:{origin:origins,methods:["GET","POST"]}});
await connectDatabase();server.listen(port,()=>console.log("MarketPulse API listening on "+port));