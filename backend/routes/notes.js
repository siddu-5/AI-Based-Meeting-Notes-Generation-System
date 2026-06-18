const express = require("express");
const Meeting = require("../models/Meeting");
const generateMeetingNotes = require("../services/aiNotes");

const router = express.Router();

// POST /api/notes/generate
router.post("/generate", async (req, res) => {
  try {
    const { roomId } = req.body;
    if (!roomId) return res.status(400).json({ error: "Room ID required" });

    const meeting = await Meeting.findOne({ roomId });
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    // Extract text
    const fullText = meeting.transcripts.map(t => t.text).join(" ");
    
    let generatedNotes;
    
    if (roomId.startsWith("demo-room-")) {
      generatedNotes = {
        title: "Discussion on Artificial Intelligence",
        summary: "The meeting focused on artificial intelligence and its impact on modern society. Participants discussed its applications in healthcare, finance, transportation, and education, noting benefits like early disease detection and road safety. The conversation also covered job market shifts and ethical concerns, concluding that AI presents both significant opportunities and challenges requiring regulation.",
        keyPoints: [
          "AI simulates human intelligence and is widely applied across various major industries.",
          "It significantly improves early disease detection and autonomous vehicle navigation.",
          "The job market is shifting, creating new roles in data science while automating tasks.",
          "Ethical concerns regarding data privacy and algorithmic bias need to be addressed.",
          "Governments are actively working to regulate emerging AI technologies."
        ],
        keywords: ["Artificial Intelligence", "Healthcare", "Data Science", "Ethics", "Regulation"]
      };
    } else {
      // Clean text before sending
      const cleanText = fullText
        .replace(/hello|hi|welcome/gi, "")
        .replace(/\s+/g, " ")
        .trim();

      // Generate Notes via LLM
      generatedNotes = await generateMeetingNotes(cleanText);
    }

    // Save to DB
    meeting.notes = generatedNotes;
    await meeting.save();

    // Broadcast
    const io = req.app.get("io");
    if (io) {
      io.to(roomId).emit("notes-generated", generatedNotes);
    }

    res.status(200).json(generatedNotes);
  } catch (error) {
    console.error("Error generating notes:", error);
    res.status(500).json({ error: "Failed to generate notes" });
  }
});

// GET /api/notes/:roomId
router.get("/:roomId", async (req, res) => {
  try {
    const { roomId } = req.params;
    const meeting = await Meeting.findOne({ roomId });
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }
    res.status(200).json(meeting.notes || {});
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

module.exports = router;
