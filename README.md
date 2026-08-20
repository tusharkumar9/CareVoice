# CareVoice AI 🎙️🩺
**Autonomous Voice-Based Patient Intake & Triage System**

## Overview
CareVoice AI is a next-generation clinical intake assistant that conducts real-time, voice-based health screenings. Designed to streamline the pre-consultation process, it autonomously gathers critical patient data—such as primary symptoms, duration, and severity—through natural conversation before they meet with a doctor.

## Key Features
* **Real-Time Voice Interaction:** Ultra-low latency voice processing using Vapi.ai for a seamless, human-like conversational experience.
* **Bilingual Auto-Switch (Hindi/English):** Intelligently detects the patient's spoken language and switches context dynamically, supporting both English and native Hindi (Devanagari) inputs.
* **Live Transcript Stream:** A console-style live transcription dashboard that tracks the entire patient-AI dialogue in real time.
* **Automated Clinical Synthesis:** Leverages Groq's high-speed LLM on the backend to extract and structure conversational data into a formatted JSON medical report.
* **Premium UI/UX:** A modern, split-screen dark-mode dashboard built with React and Tailwind CSS, ensuring an intuitive and professional interface.

## Tech Stack
* **Frontend:** React.js, Vite, Tailwind CSS, Lucide Icons, Vapi Web SDK
* **Backend:** Node.js, Express.js, CORS
* **AI & NLP:** Vapi.ai (Orchestration, STT, TTS), Groq API (LLM for Structured Report Generation)

## Architecture Flow
1. **Audio Input:** The user initiates the screening via browser WebRTC.
2. **Conversational Processing:** Vapi handles Speech-to-Text (STT), context management, and Text-to-Speech (TTS) responses instantly.
3. **Data Extraction:** Upon call termination, the complete transcript is routed to the Node.js backend endpoint.
4. **Clinical Synthesis:** The Groq model parses the raw transcript and returns a structured clinical summary (Name, Symptom, Duration, Severity).
5. **Display:** The dashboard dynamically updates with the final Post-Encounter Summary.

## Installation & Setup

### Prerequisites
* Node.js (v18 or higher)
* Vapi.ai API Key & Assistant ID
* Groq API Key

### 1. Backend Setup
\`\`\`bash
cd backend
npm install
# Create a .env file and add: GROQ_API_KEY=your_key, PORT=5000
npm run dev
\`\`\`

### 2. Frontend Setup
\`\`\`bash
cd frontend
npm install
# Create a .env file and add: VITE_VAPI_PUBLIC_KEY=your_key, VITE_VAPI_ASSISTANT_ID=your_id
npm run dev
\`\`\`

---
*Developed by Tushar Kumar*