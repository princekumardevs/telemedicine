import app from './app.js';
import 'dotenv/config'
import cors from "cors"
import { Server } from "socket.io";

const PORT = process.env.PORT || 3001;
const io = new Server(4000, { cors: { origin: "*" } });


io.on("connection", (socket) => {
  socket.on("join-room", (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit("user-joined");
    console.log("Someone Connected", roomId);
    
  });

  socket.on("offer", (roomId, offer) => {
    socket.to(roomId).emit("offer", offer);
  });

  socket.on("answer", (roomId, answer) => {
    socket.to(roomId).emit("answer", answer);
  });

  socket.on("candidate", (roomId, candidate) => {
    socket.to(roomId).emit("candidate", candidate);
  });

  socket.on("disconnect", () => {
    // handle disconnect if needed
  });
});

console.log("Signaling server running on port 4000");

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});