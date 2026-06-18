const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true
  },
  transcripts: [
    {
      text: String,
      timestamp: mongoose.Schema.Types.Mixed,
      speakerId: String,
      speakerName: String
    }
  ],
  participants: [
    {
      userId: String,
      userName: String
    }
  ],
  notes: {
    title: String,
    summary: String,
    keyPoints: [String],
    keywords: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Meeting = mongoose.model("Meeting", meetingSchema);
module.exports = Meeting;
