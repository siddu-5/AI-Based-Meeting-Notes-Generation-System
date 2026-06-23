# AI-Based-Meeting-Notes-Generation-System

An AI-powered online meeting platform inspired by Zoom, built using **React.js**, **Node.js**, **Express.js**, **MongoDB**, **WebRTC**, and **Socket.IO**. 
The platform enables real-time video conferencing, live chat, speech-to-text transcription, and automatic AI-generated meeting notes using Hugging Face's BART transformer model.

---

## Features

-  Real-time video conferencing using WebRTC
-  Live chat with Socket.IO
-  Create and join secure meeting rooms
-  User authentication with JWT
-  Speech-to-Text transcription
-  AI-generated meeting notes using Hugging Face BART
-  Save and retrieve meeting summaries
-  Export meeting notes as PDF and DOCX
-  Responsive user interface
-  MongoDB database integration

---

##  Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Socket.IO Client

### Backend
- Node.js
- Express.js
- Socket.IO
- JWT Authentication

### Database
- MongoDB

### AI & NLP
- Hugging Face Transformers
- BART Model
- Speech-to-Text API
- Natural Language Processing (NLP)

### Real-Time Communication
- WebRTC
- Socket.IO

---

## Project Structure

```
REUNRISE-Project
│
├── backend
│   ├── models
│   ├── routes
│   ├── services
│   ├── server.js
│   ├── db.js
│   └── package.json
│
├── frontend
│   ├── public
│   ├── src
│   │   ├── assets
│   │   ├── components
│   │   ├── context
│   │   ├── hooks
│   │   ├── pages
│   │   ├── utils
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

##  Installation

### Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/REUNRISE-Project.git
cd REUNRISE-Project
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
HF_API_KEY=your_huggingface_api_key
```

Run the backend

```bash
npm start
```

---

## Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file

```env
VITE_API_URL=http://localhost:5000
```

Run the frontend

```bash
npm run dev
```

---

## Screenshots

### Home Page
<img width="1914" height="1031" alt="Screenshot 2026-03-25 000249" src="https://github.com/user-attachments/assets/7e4b640b-8862-45af-b7c0-86573ad42e22" />

### Meeting Room
<img width="1917" height="1028" alt="Screenshot 2026-03-25 000610" src="https://github.com/user-attachments/assets/118dc280-37d5-4a33-b2dd-c026ad6b62b2" />

### AI Meeting Notes
<img width="914" height="603" alt="Screenshot 2026-03-25 000849" src="https://github.com/user-attachments/assets/4a5ba070-5cac-4938-a406-e0de7fa461d9" />

---

##  Key Functionalities

- User Registration & Login
- Create Meeting
- Join Meeting
- Real-time Video Communication
- Real-time Chat
- Speech-to-Text Conversion
- AI Meeting Notes Generation
- Meeting Notes Storage
- Download Notes as PDF
- Download Notes as DOCX

---

##  Security Features

- JWT Authentication
- Password Hashing
- Environment Variable Configuration
- Secure API Communication
- MongoDB Atlas Support

---

## Future Enhancements

- Meeting Recording
- Calendar Integration
- Email Meeting Invitations
- AI Action Item Extraction
- AI Task Assignment
- Multi-language Support
- Dark Mode

---

