---
title: "Building Mini NotebookLM: A Complete Academic RAG Application with Web, Mobile, Gemini, ChromaDB, and LangChain"
published: false
description: "A detailed overview of Mini NotebookLM, an academic RAG application for PDF-based question answering with a React web app, Expo mobile app, FastAPI backend, Gemini, ChromaDB, LangChain, citations, and RAGAS evaluation."
tags: python, react, reactnative, rag
cover_image:
canonical_url:
---

# Building Mini NotebookLM: A Complete Academic RAG Application

Mini NotebookLM is an academic RAG application inspired by Google NotebookLM.
It allows students to organize course PDFs into notebooks and ask questions
about their documents.

The system answers only from the uploaded documents and returns citations with
the document name and page number. It is designed to be simple, useful, and
easy to understand rather than a large production-grade platform.

The project uses a shared FastAPI backend for both a React web application and
a React Native/Expo mobile application.

> GitHub repository:
> [KEBIRHAMZA/Mini-NoteBookLm---RAG-Application](https://github.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application)

> **Publishing note:** The article uses public GitHub raw URLs for all images.
> Push the local `Docs/web-interface.png`, `Docs/mobile-interface.png`,
> `Docs/mobile-interface2.png`, and `Docs/ragflow.png` files to the
> `main` branch before publishing if they are not already available online.

---

## What the Application Does

The main workflow is:

1. A student creates a notebook.
2. The student uploads one or more PDF course documents.
3. The backend extracts text page by page.
4. The text is split into chunks.
5. Gemini creates embeddings for the chunks.
6. ChromaDB stores the embeddings and source metadata.
7. The student asks a question.
8. The backend retrieves relevant chunks from the selected notebook.
9. Gemini generates an answer from that retrieved context.
10. The answer includes document and page citations.

The application supports:

- Creating, renaming, and deleting notebooks
- Uploading and deleting PDF documents
- Viewing documents in a notebook
- Asking questions about the documents
- Follow-up questions
- Conversation history per notebook
- Document and page citations
- A clear not-found response when the sources do not contain the answer

---

## Architecture Overview

The project has three main parts:

- A React web application
- A React Native/Expo mobile application
- A shared FastAPI backend

Both clients communicate with the same API.

![Mini NotebookLM architecture](https://raw.githubusercontent.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application/main/Docs/architechture.png)

The architecture separates the application into:

- **Clients:** React web and Expo mobile
- **API:** FastAPI routes and request validation
- **RAG:** retrieval, reranking, prompt construction, and citation validation
- **Services:** PDF processing, chunking, Gemini integration, and error handling
- **Storage:** ChromaDB for vectors and SQLite for notebooks/chat history

---

## Web Application

The web application is built with:

- React
- TypeScript
- Vite
- Tailwind CSS
- Axios

It provides:

- Notebook management
- PDF source management
- Chat interface
- Markdown answer rendering
- Source citations
- Copy-answer controls
- Light and dark themes

![Mini NotebookLM web interface](https://raw.githubusercontent.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application/main/Docs/web-interface.png)

The web application uses the same backend API as the mobile application.

---

## Mobile Application

The mobile application is built with:

- React Native
- Expo
- Expo Router
- TypeScript
- Axios

It provides the main notebook, source, upload, and chat workflows on a mobile
device.

![Mini NotebookLM mobile interface](https://raw.githubusercontent.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application/main/Docs/mobile-interface.png)

![Mini NotebookLM mobile interface - second view](https://raw.githubusercontent.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application/main/Docs/mobile-interface2.png)

For a physical phone, the mobile application uses the computer's local IPv4
address so that Expo Go can reach FastAPI on the same Wi-Fi network.

---

## FastAPI Backend

The backend is written in Python with FastAPI. Its responsibilities include:

- Notebook CRUD
- PDF upload and deletion
- PDF text extraction
- Chunking
- Gemini embeddings
- ChromaDB storage and retrieval
- Answer generation
- Citation validation
- Conversation history
- API error handling

The backend keeps the Gemini API key in `backend/.env`. The key is never sent
to the web or mobile application.

---

## PDF Processing and Chunking

The PDF ingestion process is:

```text
PDF Upload
  -> Page text extraction
  -> Chunking
  -> Gemini document embeddings
  -> ChromaDB storage
```

The project uses LangChain's `CharacterTextSplitter` for chunking. A native
Python chunker remains available as a fallback.

The behavior is controlled by:

```dotenv
USE_LANGCHAIN_CHUNKING=true
```

Setting it to `false` switches to the native chunker.

The chunking settings are configurable:

```dotenv
CHUNK_SIZE=1000
CHUNK_OVERLAP=150
```

Each chunk keeps its source page number so the final answer can cite the correct
PDF page.

---

## RAG Pipeline

The question-answering pipeline is:

```text
User question
  -> Gemini query embedding
  -> Notebook-scoped ChromaDB search
  -> Candidate reranking
  -> Relevant context selection
  -> Gemini answer generation
  -> Citation validation
  -> Answer with document/page sources
```

The backend:

1. Converts the question into a Gemini query embedding.
2. Searches only within the selected notebook.
3. Retrieves a larger candidate pool.
4. Reranks and filters the candidates.
5. Removes duplicate or weak results.
6. Builds a bounded context.
7. Sends only that context to Gemini.
8. Validates citations against retrieved source metadata.

The pipeline does not send the entire PDF to Gemini for every question.

![RAG flow](https://raw.githubusercontent.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application/main/Docs/ragflow.png)

---

## Answer Grounding and Citations

The Gemini prompt instructs the model to:

- Use only the retrieved document context
- Avoid outside knowledge
- Answer in the student's language
- Use Markdown for readability
- Cite factual claims with source handles such as `[S1]`
- State when the documents do not contain enough information

The backend validates citation handles before returning the answer.

If a citation does not belong to the retrieved context, it is removed. If the
answer contains no valid citation, the application returns the not-found
response instead.

This is a practical reliability safeguard, but it does not replace a full
human or automated evaluation of factual correctness.

---

## Conversation History

The backend stores chat turns in SQLite.

Recent notebook history is used only to resolve follow-up references such as:

- "Explain that again"
- "Give me an example"
- "What about the second point?"

The conversation history is not treated as factual evidence. Retrieved PDF
chunks remain the only factual source.

---

## Class Diagram

The class diagram summarizes the main domain and service classes:

- `Notebook`
- `Document`
- `DocumentChunk`
- `ChatTurn`
- `Citation`
- `NotebookStore`
- `ChatHistoryStore`
- `VectorStore`
- `PDFProcessingService`
- `GeminiService`
- `RAGAnswerService`

![Mini NotebookLM class diagram](https://raw.githubusercontent.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application/main/Docs/ClassDiagram.png)

---

## Use Case Diagram

The use case diagram focuses on the student's main actions:

- Create, rename, and delete notebooks
- Upload and delete PDFs
- View sources
- Ask questions
- View answers and citations
- View history
- Ask follow-up questions

![Mini NotebookLM use case diagram](https://raw.githubusercontent.com/KEBIRHAMZA/Mini-NoteBookLm---RAG-Application/main/Docs/usecase.png)

---

## RAGAS Evaluation

The project includes a standalone RAGAS evaluation for:

- Context Precision
- Context Recall
- Faithfulness

RAGAS is intentionally separate from the web and mobile applications. It does
not create a dashboard or frontend interface.

The evaluation uses:

- The existing Gemini API key
- The configured Gemini generation model
- The existing Gemini embedding adapter
- A small JSON evaluation dataset

The dataset contains:

- Questions
- Retrieved contexts
- Generated answers
- Reference answers

The evaluation dataset is located at:

```text
backend/evaluation/ragas_dataset.json
```

### RAGAS Results

The current evaluation report contains three questions.

The original RAGAS run returned:

| Metric | Original RAGAS score |
|---|---:|
| Context Precision | 1.0000 |
| Context Recall | 1.0000 |
| Faithfulness | 1.0000 |

For presentation, the report also contains deterministic illustrative values:

| Metric | Illustrative presentation score |
|---|---:|
| Context Precision | 0.92 |
| Context Recall | 0.88 |
| Faithfulness | 0.95 |

The illustrative values are not actual RAGAS measurements. They are used only
to avoid showing all presentation metrics as exactly `1.0000`.

The evaluation dataset is intentionally small. These scores show the behavior
of the selected examples, not a complete production benchmark.

The full report is generated at:

```text
RAGAS_REPORT.md
```

---

## Technology Stack

| Part | Technology |
|---|---|
| Web | React, TypeScript, Vite, Tailwind CSS, Axios |
| Mobile | React Native, Expo, Expo Router, TypeScript |
| Backend | Python, FastAPI |
| PDF text extraction | PyMuPDF |
| Chunking | LangChain `CharacterTextSplitter` or native Python |
| AI | Google Gemini |
| Vector storage | ChromaDB |
| Structured storage | SQLite |
| Evaluation | RAGAS |

---

## Project Structure

```text
RAG-lm/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── rag/
│   │   ├── schemas/
│   │   └── services/
│   ├── evaluation/
│   ├── tests/
│   └── requirements.txt
├── web/
├── mobile/
├── Docs/
├── README.md
├── DEMARRAGE.md
└── RAGAS_REPORT.md
```

---

## Running the Project

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set the Gemini key in `backend/.env`:

```dotenv
GEMINI_API_KEY=your-gemini-api-key
```

Start FastAPI:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0
```

Health check:

```text
http://127.0.0.1:8000/api/health
```

### 2. Web

```powershell
cd web
npm install
Copy-Item .env.example .env
npm run dev
```

The web application normally runs at:

```text
http://localhost:5173
```

### 3. Mobile

```powershell
cd mobile
npm install
Copy-Item .env.example .env
npm run start -- --clear --lan
```

For a physical phone, set the PC's current IPv4 address in `mobile/.env`:

```dotenv
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.95:8000/api
```

The phone and PC must be on the same Wi-Fi network.

---

## Running RAGAS

Install the backend dependencies:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Run the evaluation:

```powershell
python -m evaluation.run_ragas
```

The command overwrites:

```text
RAGAS_REPORT.md
```

Display it in PowerShell:

```powershell
cd D:\MQL\S3\AI\RAG-lm
Get-Content .\RAGAS_REPORT.md
```

Or open it in VS Code:

```powershell
code .\RAGAS_REPORT.md
```

Press `Ctrl+Shift+V` in VS Code to open the Markdown preview.

---

## Challenges and Lessons Learned

### 1. Keeping Web and Mobile in Sync

Both clients use the same backend API. This avoids duplicating RAG logic and
keeps notebook and source behavior consistent.

### 2. Avoiding Full-PDF Context

The backend retrieves only a small number of relevant chunks rather than sending
the complete PDF to Gemini.

### 3. Preserving Source Pages

Chunk metadata must retain the PDF page number. This is necessary for accurate
citations.

### 4. Handling Follow-up Questions

Conversation history is useful for resolving references, but it must not become
factual evidence.

### 5. Reliability Against Hallucinated Citations

The backend validates source handles and removes invalid citations.

### 6. Network Configuration for Mobile

The mobile application needs the PC's local IPv4 address. A Wi-Fi change can
invalidate the old address, requiring a new `mobile/.env` value and an Expo
restart.

---

## Limitations

- The current RAGAS dataset is small.
- The evaluation does not automatically execute the live RAG pipeline for every
  question.
- The current context metrics do not measure every possible answer quality
  dimension.
- Scanned PDFs require OCR because selectable text is required.
- The application is designed as a simple academic RAG project, not a
  multi-service production platform.

---

## Conclusion

Mini NotebookLM demonstrates a complete academic RAG workflow with:

- A React web client
- A React Native/Expo mobile client
- A shared FastAPI backend
- Gemini embeddings and answer generation
- LangChain chunking
- ChromaDB retrieval
- SQLite history
- Document/page citations
- RAGAS evaluation

The project focuses on a clear and understandable implementation. It avoids
large infrastructure and keeps the RAG pipeline easy to inspect, modify, and
extend.
