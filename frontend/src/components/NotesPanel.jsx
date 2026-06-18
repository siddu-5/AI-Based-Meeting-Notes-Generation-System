import React, { useState, useEffect } from "react";
import { X, FileDown, Loader2 } from "lucide-react";
import { socket } from "../socket";
import { useMeeting } from "../context/MeetingContext";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun } from "docx";

export default function NotesPanel({ roomId }) {
  const { isNotesOpen, toggleNotes, setIsNotesOpen } = useMeeting();
  const [notes, setNotes] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleNotes = (data) => {
      setNotes(data);
      setLoading(false);
      setIsNotesOpen(true);
    };

    socket.on("notes-generated", handleNotes);
    return () => socket.off("notes-generated", handleNotes);
  }, [setIsNotesOpen]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      await fetch(`${API_URL}/api/notes/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId })
      });
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!notes) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(notes.title || "Meeting Notes", 10, 15);
    doc.setFontSize(12);
    doc.text("Summary", 10, 25);
    doc.setFontSize(10);
    const splitSummary = doc.splitTextToSize(notes.summary || "", 190);
    doc.text(splitSummary, 10, 31);
    
    let y = 31 + splitSummary.length * 6;
    doc.setFontSize(12);
    doc.text("Key Points", 10, y + 4);
    y += 10;
    doc.setFontSize(10);
    (notes.keyPoints || []).forEach(pt => {
      const splitPoint = doc.splitTextToSize(`• ${pt}`, 180);
      doc.text(splitPoint, 15, y);
      y += splitPoint.length * 5;
    });

    doc.setFontSize(12);
    doc.text("Keywords", 10, y + 4);
    doc.setFontSize(10);
    doc.text((notes.keywords || []).join(", "), 10, y + 10);
    
    doc.save("Meeting-Notes.pdf");
  };

  const downloadDOCX = async () => {
    if (!notes) return;
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({ children: [new TextRun({ text: notes.title || "Meeting Notes", bold: true, size: 32 })] }),
          new Paragraph({ children: [new TextRun({ text: "Summary", bold: true, size: 24 })] }),
          new Paragraph({ text: notes.summary || "" }),
          new Paragraph({ children: [new TextRun({ text: "Key Points", bold: true, size: 24 })] }),
          ...(notes.keyPoints || []).map(pt => new Paragraph({ text: "• " + pt })),
          new Paragraph({ children: [new TextRun({ text: "Keywords", bold: true, size: 24 })] }),
          new Paragraph({ text: (notes.keywords || []).join(", ") })
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Meeting-Notes.docx";
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    // Relying strictly on DOM element proxy interaction
  }, [notes]);

  if (!isNotesOpen) {
    if (!notes) return null;
    return (
      <div className="hidden">
        <button id="btn-dl-pdf" onClick={downloadPDF}></button>
        <button id="btn-dl-docx" onClick={downloadDOCX}></button>
      </div>
    );
  }

  return (
    <aside className="w-[350px] bg-[#1f1f1f] border-l border-gray-700/50 flex flex-col h-full shadow-2xl animate-slide-in p-4 text-white overflow-hidden shrink-0">
      <div className="flex items-center justify-between mb-4 border-b border-gray-700/50 pb-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">📝 AI Meeting Notes</h2>
        <button onClick={toggleNotes} className="text-gray-400 hover:text-white transition group p-1.5 rounded-lg hover:bg-[#2b2b2b]">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col gap-4">
        {!notes ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <p className="text-gray-400 text-sm">Generate AI notes from your meeting transcripts instantly.</p>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : "Generate Notes"}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-blue-400">{notes.title}</h3>
            </div>
            <div className="bg-[#2b2b2b] p-3 rounded-lg border border-gray-700/50">
              <h4 className="text-sm font-semibold text-gray-300 mb-1">Summary</h4>
              <p className="text-sm text-gray-100">{notes.summary}</p>
            </div>
            <div className="bg-[#2b2b2b] p-3 rounded-lg border border-gray-700/50">
              <h4 className="text-sm font-semibold text-gray-300 mb-2">Key Points</h4>
              <ul className="text-sm text-gray-100 space-y-1 pl-4 list-disc">
                {notes.keyPoints?.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>
            <div className="bg-[#2b2b2b] p-3 rounded-lg border border-gray-700/50">
              <h4 className="text-sm font-semibold text-gray-300 mb-1">Keywords</h4>
              <div className="flex flex-wrap gap-2 text-xs">
                {notes.keywords?.map((k, i) => (
                  <span key={i} className="bg-blue-600/30 text-blue-300 px-2 py-1 rounded-full border border-blue-500/30">
                    {k}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="pt-4 flex gap-2 w-full">
              <button id="btn-dl-pdf" onClick={downloadPDF} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg flex justify-center items-center gap-2 transition text-sm">
                <FileDown size={16} /> PDF
              </button>
              <button id="btn-dl-docx" onClick={downloadDOCX} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg flex justify-center items-center gap-2 transition text-sm">
                <FileDown size={16} /> DOCX
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
