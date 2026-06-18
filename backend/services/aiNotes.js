require("dotenv").config();
const axios = require("axios");

async function generateMeetingNotes(fullText) {
  const HF_API_KEY = process.env.HF_API_KEY;
  const cleanedText = fullText
    .replace(/\b(hello|hi|welcome|okay|are you there|yeah|yep|thanks|goodbye|bye)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  try {
    const response = await axios.post(
      "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
      { 
        inputs: cleanedText,
        parameters: { min_length: 30, max_length: 150 } 
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const summaryText = response.data[0].summary_text;
    
    // Extract keywords manually to mimic intelligence safely
    const words = summaryText.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
    const stop = new Set(["the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "with", "by", "about", "like", "through", "over", "before", "between", "after", "since", "without", "under", "within", "this", "that", "it", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "can", "could", "shall", "should", "will", "would", "may", "might", "must", "we", "they", "i", "he", "she"]);
    const freq = {};
    words.forEach(w => { if (w.length > 4 && !stop.has(w)) freq[w] = (freq[w] || 0) + 1; });
    const keywords = Object.entries(freq).sort((a,b) => b[1] - a[1]).slice(0, 5).map(x => x[0].charAt(0).toUpperCase() + x[0].slice(1));

    return {
      title: keywords.length >= 2 ? `Discussion on ${keywords[0]} & ${keywords[1]}` : "Meeting Notes",
      summary: summaryText,
      keyPoints: summaryText.split(/(?<=\.)\s+/).filter(s => s.length > 15).slice(0, 5),
      keywords: keywords
    };

  } catch (error) {
    console.error("HF API Error:", error.response?.data || error.message);
    throw error;
  }
}

module.exports = generateMeetingNotes;