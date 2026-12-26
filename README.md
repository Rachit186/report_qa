# Report Q&A (MERN + RAG)
Name: Rachit Jain
Frontend: React, built with Vite, styled with plain CSS
Backend: Node.js and Express
Database: MongoDB Atlas, with Mongoose
Search: Atlas Vector Search, to find the most relevant parts of a report
AI: Google Gemini API, using gemini-embedding-001 for embeddings and gemini-3.5-flash-lite for answers (the default setting)
File handling: Multer for PDF uploads and unpdf for text extraction
Configuration: dotenv for API keys and the database connection
Communication: REST API with JSON, plus multipart form data for uploads
Technique: Retrieval-Augmented Generation (RAG)

## Run it
1. Install Node.js 20 or newer.
2. MongoDB Atlas: create a free cluster, add a database user, allow your IP under Network Access, copy the connection string.
3. Google AI Studio: create a Gemini API key.
4. `cp server/.env.example server/.env` and fill in both values.
5. `npm run setup`
6. Terminal 1: `cd server && npm run dev`
7. Terminal 2: `cd client && npm run dev`, then open http://localhost:5173

## Deploy free (Render, one service)
Push to GitHub, create a Web Service, set Build Command `npm run build`, Start Command `npm start`, and add the .env values as environment variables. In Atlas, allow Render's outbound IPs (or 0.0.0.0/0 for a demo, with a strong password).
There is no login, so anyone with the link can use your API quota and see uploads.

## What is RAG?
Retrieval-Augmented Generation: first retrieve the relevant text, then have the model write an answer from it. The model is not trained on your report. It reads a few excerpts at question time, which lets it cite pages and lowers (does not remove) made-up answers.
An embedding is a list of numbers (here 768) representing meaning, so "money owed" lands near "liabilities".

## How client and server communicate
HTTP requests. In development Vite forwards /api to port 5000. In production Express serves both the React build and the API.

| Request | Sends | Returns |
|---|---|---|
| GET /api/reports | nothing | list of reports |
| POST /api/reports | multipart form: PDF, start page | the saved report |
| POST /api/ask | JSON: reportId, question | answer and source chunks |

## What happens in the backend
Upload: multer holds the PDF in memory > unpdf extracts text per page > pages are split into overlapping chunks > Gemini embeds each chunk > MongoDB stores text, page and vector.

Question: embed the question > Atlas $vectorSearch finds the 5 closest chunks in that report > they go into a prompt with the question > Gemini answers > React shows the answer and sources.

## Stack
MongoDB stores data and searches vectors. Express defines the API. React is the interface. Node runs the server. The API key stays on the server.

## Limits
30 pages per upload. Scanned PDFs are not supported. Tables can extract badly, so verify figures.
