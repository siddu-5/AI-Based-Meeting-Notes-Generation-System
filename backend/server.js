require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json()); // parse JSON bodies

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const notesRoutes = require("./routes/notes");
app.use("/api/notes", notesRoutes);

const connectDB = require("./db");
const Meeting = require("./models/Meeting");

connectDB();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

const rooms = {};

io.on("connection", socket => {

  console.log("User connected:", socket.id);

  socket.on("join-room", async ({ roomId, userId, userName }) => {
    const name = userName;

    if (!rooms[roomId]) {
      rooms[roomId] = [];
    }

    const users = rooms[roomId];

    users.push({
      id: socket.id,
      name
    });

    socket.join(roomId);

    const otherUsers = users.filter(u => u.id !== socket.id);

    // send existing users to new user
    socket.emit("all-users", otherUsers);

    // notify others that a new user joined
    socket.to(roomId).emit("user-joined", {
      id: socket.id,
      name
    });

    try {
      let meeting = await Meeting.findOne({ roomId });
      if (!meeting) {
        meeting = new Meeting({
          roomId,
          transcripts: [],
          participants: []
        });
      }

      const exists = meeting.participants.find(p => p.userId === userId);
      if (!exists) {
        meeting.participants.push({ userId, userName });
        console.log("Participants:", meeting.participants.length);
      }
      
      await meeting.save();

      socket.emit("initial-transcripts", meeting.transcripts);
      
      if (meeting.notes && meeting.notes.title) {
        socket.emit("notes-generated", meeting.notes);
      }
    } catch (error) {
      console.error("Error fetching initial transcripts or adding participant:", error);
    }

  });

  socket.on("sending-signal", payload => {

    io.to(payload.userToSignal).emit("user-signal", {
      signal: payload.signal,
      callerId: payload.callerId,
      callerName: payload.callerName
    });

  });

  socket.on("returning-signal", payload => {

    io.to(payload.callerId).emit("receiving-returned-signal", {
      signal: payload.signal,
      id: socket.id
    });

  });

  socket.on("chat-message", ({ roomId, message }) => {
    socket.to(roomId).emit("receive-message", message);
  });

  socket.on("transcript-update", async (data) => {
    const { roomId, text, timestamp, speakerId, speakerName } = data;
    try {
      let meeting = await Meeting.findOne({ roomId });
      if (!meeting) {
        meeting = new Meeting({ roomId, transcripts: [], participants: [] });
      }
      meeting.transcripts.push({
        text,
        timestamp,
        speakerId,
        speakerName
      });
      await meeting.save();
      
      console.log("Transcript saved:", text);
      
      io.to(roomId).emit("transcript-update", data);
    } catch (error) {
      console.error("Error saving transcript:", error);
    }
  });

  socket.on("toggle-audio", ({ roomId, status }) => {
    socket.to(roomId).emit("user-audio-status", { userId: socket.id, status });
  });

  socket.on("toggle-video", ({ roomId, status }) => {
    socket.to(roomId).emit("user-video-status", { userId: socket.id, status });
  });

  socket.on("raise-hand", ({ roomId, isRaised }) => {
    socket.to(roomId).emit("hand-status-update", { userId: socket.id, isRaised });
  });

  socket.on("toggle-screen-share", ({ roomId, status }) => {
    socket.to(roomId).emit("user-screen-share-status", { userId: socket.id, status });
  });

  socket.on("disconnect", () => {

    console.log("User disconnected:", socket.id);

    for (const roomId in rooms) {

      rooms[roomId] = rooms[roomId].filter(
        user => user.id !== socket.id
      );

      socket.to(roomId).emit("user-left", socket.id);

      if (rooms[roomId].length === 0) {
        delete rooms[roomId];
      }

    }

  });

});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});