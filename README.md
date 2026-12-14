# Smart Site Report & Safety AI Assistant

<ber>

![Smart Site Report AI Screenshot](./screen%201.png)

<ber>

A simple React web tool for civil site engineers to turn quick, messy field notes (and optional site photos) into a structured Daily Site Report and a customized Site Safety Checklist.

## What is this project?

At the end of a long day on site, engineers usually have messy notes on their phone in Arabic or English. Writing a clean formal daily report for management and checking safety points takes extra time.

This tool solves that problem using Google's Gemini AI (`@google/genai`). You type your quick notes (or attach a site photo), and in seconds it organizes everything into a professional report with safety reminders ready to copy to WhatsApp/Email or save as PDF.

## Main Features

- **Messy Notes to Formal Report:** Organizes notes into Executed Works, Manpower & Equipment, Issues/Delays, and Plan for Tomorrow.
- **Arabic & English Support:** Understands Arabic, English, or mixed notes and automatically formats the text direction (`RTL` / `LTR`).
- **Site Safety Checklist (HSE):** Generates practical safety warnings based on the actual tasks or hazards mentioned in your notes or visible in the uploaded photo.
- **One-Click Copy:** Copies the full report cleanly for WhatsApp or Email.
- **PDF Export:** Uses clean print styling (`@media print`) to save the report directly as a PDF without form clutter.
- **Safe API Key Handling:** Never hardcodes your API key in the source code. You paste your Gemini key in the UI and it stays in your browser's `localStorage`.

## Project Structure

```text
site-report-ai/
│
├── src/
│   ├── App.jsx       # Form inputs, image upload, Gemini API call, copy & PDF buttons
│   ├── App.css       # Clean UI styles + @media print rules for PDF export
│   └── main.jsx      # React entry point
├── index.html
├── package.json      # Dependencies (@google/genai, react-markdown)
└── README.md
```

## How to run it locally

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open the local URL shown in the terminal (usually `http://localhost:5173`), paste your free Gemini API key from Google AI Studio, and test it out!