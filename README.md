# Mini NotebookLM

Mini NotebookLM is a document-based study application. It lets users organize
PDF course material into notebooks and ask questions about those documents.

The application uses Retrieval-Augmented Generation (RAG): it finds the most
relevant passages in the uploaded PDFs, sends those passages to Google Gemini,
and produces an answer that is grounded in the selected notebook. Answers
include document and page citations so users can verify the source.

## What the Application Does

- Creates, renames, and deletes notebooks.
- Uploads and removes PDF documents.
- Searches the uploaded documents for relevant information.
- Answers questions in a source-grounded conversation.
- Keeps chat history for each notebook.
- Displays citations with the document name and page number.
- Refuses to invent an answer when the uploaded documents do not contain the
  requested information.

## Application Parts

The project has three clients/services that work together:

### Web Application

The web interface is built with React, TypeScript, Vite, and Tailwind CSS.
It provides the complete notebook workflow:

- Manage notebooks.
- Upload PDF files.
- Review the sources in each notebook.
- Ask questions and read cited answers.
- Continue previous conversations.

### Mobile Application

The mobile interface is built with React Native, Expo, and Expo Router. It
offers the same core experience on phones:

- Create and manage study notebooks.
- Add PDF sources.
- Ask questions about the current notebook.
- Read answers with source references.

### Backend API

The backend is a Python FastAPI application. It manages the application data
and the RAG workflow:

- Stores notebooks and chat history in SQLite.
- Extracts PDF text page by page.
- Splits text into searchable chunks.
- Creates embeddings with Google Gemini.
- Stores embeddings and source metadata in ChromaDB.
- Retrieves relevant passages for each question.
- Generates a grounded answer with Gemini.
- Returns document and page citations.

## How RAG Works

1. A user adds a PDF to a notebook.
2. The backend extracts text from every page.
3. The text is divided into chunks.
4. Gemini creates an embedding for each chunk.
5. The chunks and embeddings are stored in ChromaDB.
6. The user asks a question.
7. Gemini creates an embedding for the question.
8. ChromaDB finds the passages most similar to the question.
9. The backend sends the question and relevant passages to Gemini.
10. Gemini generates an answer using only those passages.
11. The response includes citations to the original document and page.

## Technologies

| Application part | Technologies |
|---|---|
| Web | React, TypeScript, Vite, Tailwind CSS, Axios |
| Mobile | React Native, Expo, Expo Router, TypeScript |
| Backend | Python, FastAPI |
| PDF processing | PyMuPDF |
| Text splitting | LangChain or the native chunker |
| AI and embeddings | Google Gemini |
| Vector storage | ChromaDB |
| Application data | SQLite |

## Requirements

- Windows with PowerShell
- Python 3.12 or newer
- Node.js and npm
- A Google Gemini API key
- A phone or emulator for the mobile application

## Installation and Startup

The complete startup guide is available in [DEMARRAGE.md](DEMARRAGE.md).

The application needs three processes:

1. The FastAPI backend.
2. The Vite web application.
3. The Expo mobile application when mobile use is needed.

The backend must stay running while the web or mobile application is in use.

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Add the Gemini API key to `backend\.env`, then start the API:

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Web

```powershell
cd web
npm install
Copy-Item .env.example .env
npm run dev
```

The web application normally runs at `http://localhost:5173`.

### Mobile

```powershell
cd mobile
npm install
Copy-Item .env.example .env
npm run start -- --lan
```

For a physical phone, set `EXPO_PUBLIC_API_BASE_URL` in `mobile\.env` to the
PC's local IPv4 address. See [DEMARRAGE.md](DEMARRAGE.md) for the exact
network setup.

## Project Structure

```text
RAG-lm/
├── backend/
│   ├── app/           FastAPI routes, RAG, services, and storage
│   ├── data/          SQLite database, ChromaDB, and uploaded PDFs
│   ├── evaluation/    RAG quality dataset and evaluation runner
│   └── tests/         Backend tests
├── web/
│   └── src/           React web interface
├── mobile/
│   ├── app/           Expo Router screens
│   └── components/    Reusable mobile components
├── DEMARRAGE.md       Detailed startup and network instructions
└── README.md
```

## API

The backend exposes its HTTP API at `http://localhost:8000/api`. Interactive
API documentation is available at `http://localhost:8000/docs`.

The main API areas are:

- `/api/notebooks` - notebook management.
- `/api/notebooks/{id}/documents` - PDF upload and deletion.
- `/api/notebooks/{id}/chat` - questions and answers.
- `/api/notebooks/{id}/chat/history` - saved chat history.
- `/api/health` - backend health check.
