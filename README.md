# DocuMind — AI-Powered Document Assistant

**Chat with your documents. Understand complex information. Extract what matters.**

DocuMind is an AI-powered document assistant designed to make working with PDF documents easier and more efficient. It allows users to upload documents, ask questions about their contents, generate summaries, and extract important information using large language models.

Instead of manually searching through lengthy documents, users can interact with their documents through a conversational interface and get structured, understandable responses.

🌐 **Live Application:** [https://documind-explain.vercel.app/](https://documind-explain.vercel.app/)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [How It Works](#how-it-works)
- [AI and Language Model](#ai-and-language-model)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Authentication and Data Security](#authentication-and-data-security)
- [Supported Documents and Languages](#supported-documents-and-languages)
- [Limitations](#limitations)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Deployment](#deployment)
- [Future Improvements](#future-improvements)
- [Project Status](#project-status)

---

## Overview

Working with lengthy documents can be time-consuming, especially when users need to find specific information, understand complex content, or identify important details.

DocuMind addresses this problem by providing an AI-powered workspace where users can interact with their uploaded documents.

The application currently provides three primary ways to work with documents:

1. **Chat** — Ask questions and receive answers based on the uploaded document.
2. **Summarize** — Generate summaries of documents at different levels of detail.
3. **Extract Information** — Identify and retrieve important information in a structured format.

DocuMind also includes user authentication and document-level access control, allowing users to maintain their own private document workspace.

The project is built with Next.js and uses Supabase for authentication and PostgreSQL database hosting.

---

## Features

### 1. PDF Document Upload

- Upload PDF documents to your personal workspace.
- Extract textual content from uploaded PDFs.
- Store document information in a PostgreSQL database.
- Associate uploaded documents with the authenticated user.
- Access previously uploaded documents from the dashboard.

### 2. AI-Powered Document Chat

Interact with your uploaded documents using natural language.

Users can ask questions about the contents of a document and receive AI-generated responses based on its extracted text.

The chat functionality is designed to help users:

- Understand complicated sections.
- Find specific information.
- Ask questions without manually searching through pages.
- Get explanations of document content.
- Interact with documents in English or Nepali.

### 3. Document Summarization

Generate summaries without manually reading an entire document.

DocuMind currently supports three summary lengths:

| Summary Type | Description                                                                 |
| ------------ | --------------------------------------------------------------------------- |
| Short        | A concise overview of the document's main points.                           |
| Medium       | A more detailed summary covering important information.                     |
| Detailed     | A comprehensive summary containing additional context and relevant details. |

Summaries are generated using the document's extracted text and an AI language model.

### 4. Structured Information Extraction

Extract important information from documents instead of manually identifying and organizing it.

The extraction functionality is designed to identify information such as:

- People and their roles.
- Organizations and their details.
- Important dates and events.
- Financial information.
- Document-specific information.

The extraction response uses structured data types so that information can be displayed in an organized format.

For Nepali documents, the extraction functionality is designed to return both English and Nepali representations of relevant information.

### 5. User Authentication

DocuMind uses Supabase Authentication to manage user accounts.

Features include:

- User registration.
- Email confirmation.
- Login using email and password.
- Session management.
- Logout.
- Protected application pages.

### 6. User-Specific Document Access

Documents and conversations are associated with their respective authenticated users.

The application checks authentication and ownership before allowing access to protected document and conversation resources.

This helps prevent one user from accessing another user's documents through direct API requests.

### 7. User Profile and Settings

The application includes dedicated profile and settings areas for managing the user's account experience.

### 8. Responsive User Interface

DocuMind uses a modern interface built with Tailwind CSS and shadcn/ui.

The interface focuses on:

- A clean document workspace.
- Simple navigation.
- An organized document dashboard.
- A conversational document interface.
- Indigo-based visual accents.
- Light and dark appearance support.

---

## How It Works

The general document-processing workflow is:

```text
                 USER
                   |
                   v
          Upload PDF Document
                   |
                   v
          Next.js API Route
                   |
                   v
          PDF Text Extraction
                   |
                   v
          Extracted Document Text
                   |
                   v
          Store in PostgreSQL
                   |
                   v
          User Selects a Feature
             /      |       \
            /       |        \
           v        v         v
         Chat    Summarize  Extract
           \        |        /
            \       |       /
             v      v      v
              OpenRouter API
                    |
                    v
             Language Model
                    |
                    v
             Generated Result
                    |
                    v
              Display in UI
```

### Document Processing

When a user uploads a PDF:

1. The application receives the uploaded file through a Next.js API route.
2. The PDF processing library extracts its textual content.
3. The extracted text and document metadata are stored in the database.
4. The document becomes available in the user's workspace.

### AI Processing

When a user interacts with a document:

1. The frontend sends a request to the appropriate API route.
2. The API verifies the user's authentication and document access.
3. The application retrieves the relevant document content.
4. The content and instructions are sent to the language model through OpenRouter.
5. The model generates a response.
6. The response is returned to the frontend and displayed to the user.

---

## AI and Language Model

DocuMind uses a Large Language Model (LLM) to understand document content and generate responses.

### OpenRouter

The application communicates with language models through [OpenRouter](https://openrouter.ai/).

OpenRouter provides a unified API for accessing different language models.

DocuMind uses the OpenAI JavaScript SDK with OpenRouter's API endpoint:

```text
https://openrouter.ai/api/v1
```

This allows the application to communicate with compatible language models without directly integrating each model provider separately.

### Configured Model

The currently configured model identifier is:

```text
openrouter/free
```

This is OpenRouter's free-model routing option.

**Important:** `openrouter/free` is not the name of one specific language model. It routes requests to eligible free models available through OpenRouter. Consequently, the underlying model can change depending on availability and routing.

This approach was chosen to make AI functionality accessible during development without requiring a paid model for every request.

### What the LLM Does

The language model is responsible for:

- Understanding natural-language questions.
- Interpreting extracted document text.
- Generating document-based answers.
- Producing summaries.
- Identifying important entities and information.
- Returning structured extraction results.
- Handling English and Nepali document interactions.

The model is not fine-tuned specifically for DocuMind. It is used through API-based inference with application-provided instructions and document content.

---

## Technology Stack

| Technology            | Purpose                                            |
| --------------------- | -------------------------------------------------- |
| Next.js 16            | Full-stack React framework and application routing |
| React 19              | User interface development                         |
| TypeScript            | Static typing and improved code maintainability    |
| Tailwind CSS          | Utility-first styling                              |
| shadcn/ui             | Reusable interface components                      |
| Lucide React          | Icons                                              |
| Supabase Auth         | User authentication and session management         |
| Supabase PostgreSQL   | Relational database hosting                        |
| Prisma ORM 8 RC       | Database access and data management                |
| OpenRouter            | LLM API access and model routing                   |
| OpenAI JavaScript SDK | Communication with the OpenRouter-compatible API   |
| pdf-parse             | PDF text extraction                                |
| Vercel                | Application deployment and hosting                 |

### Frontend

**Next.js, React, TypeScript, Tailwind CSS, shadcn/ui**

The frontend is built using the Next.js App Router.

React handles interactive components, while TypeScript provides type safety throughout the application.

Tailwind CSS and shadcn/ui are used to build and style the user interface.

### Backend

**Next.js API Routes**

The backend is implemented using Next.js Route Handlers.

These API routes handle:

- Document uploads.
- Document retrieval.
- Conversation creation.
- Chat requests.
- Summary generation.
- Information extraction.
- Authentication checks.
- User-specific resource access.

### Database

**Supabase PostgreSQL + Prisma ORM**

Supabase provides the PostgreSQL database used by DocuMind.

Prisma ORM is used to interact with database records through application code.

The database manages application data such as:

- Users.
- Documents.
- Conversations.
- Messages.

### Authentication

**Supabase Auth**

Supabase Authentication handles account registration, login, and session management.

The application uses `@supabase/ssr` and `@supabase/supabase-js` to integrate authentication into the Next.js application.

### AI Integration

**OpenRouter + OpenAI SDK**

The OpenAI JavaScript SDK is configured with OpenRouter's API endpoint to communicate with the configured language model.

This keeps the model integration flexible and allows the model configuration to be changed without redesigning the entire application.

---

## Application Architecture

DocuMind follows a full-stack application architecture.

```text
documind/
|
|-- src/
|   |
|   |-- app/
|   |   |
|   |   |-- api/
|   |   |   |-- users/
|   |   |   |-- documents/
|   |   |   |-- conversations/
|   |   |   |-- chat/
|   |   |   |-- message/
|   |   |
|   |   |-- documents/
|   |   |-- login/
|   |   |-- signup/
|   |   |-- profile/
|   |   |-- settings/
|   |
|   |-- lib/
|   |   |-- supabase/
|   |
|   |-- types/
|
|-- public/
|
|-- prisma.config.ts
|-- next.config.ts
|-- package.json
|-- tsconfig.json
```

*This is a simplified representation of the project structure. Some generated Prisma files and supporting components are omitted.*

### API Responsibilities

| API Route                  | Responsibility                       |
| -------------------------- | ------------------------------------ |
| `/api/users`               | User-related data                    |
| `/api/documents`           | Document upload and retrieval        |
| `/api/conversations`       | Conversation creation and management |
| `/api/chat`                | AI-powered document chat             |
| `/api/message`             | Message-related operations           |
| `/api/documents/summarize` | Document summarization               |
| `/api/documents/extract`   | Structured information extraction    |

---

## Authentication and Data Security

Authentication and user-specific data access are important parts of DocuMind.

The application uses Supabase Auth to identify authenticated users.

Protected API routes retrieve the authenticated user from the Supabase session before performing operations.

For document and conversation operations, the application checks ownership to ensure that users can only access resources associated with their own accounts.

Security-related implementation includes:

- Server-side authentication checks.
- User-specific database queries.
- Document ownership validation.
- Conversation ownership validation.
- Server-side handling of sensitive API keys.
- Environment variables for database and API credentials.

**Note:** These measures are application-level protections. They do not mean the application has undergone a formal security audit or penetration test.

---

## Supported Documents and Languages

### Document Format

The current document-processing workflow is designed around:

- PDF documents containing extractable text.

### Languages

DocuMind is designed to work with:

- English documents.
- Nepali documents.

The application supports asking questions in English about Nepali documents and includes bilingual English/Nepali output for structured extraction.

Language-model output quality may vary depending on the document's language, formatting, complexity, and the underlying model selected by OpenRouter.

---

## Limitations

DocuMind is an ongoing project, and there are several limitations in its current implementation.

### 1. No RAG Pipeline Yet

The current implementation does not use a Retrieval-Augmented Generation (RAG) pipeline.

It does not currently implement:

- Document chunking.
- Embedding generation.
- Vector database storage.
- Semantic similarity search.
- Retrieval of selected document chunks.

Instead, the application works with the extracted document text and supplies document content to the language model.

This keeps the current architecture relatively simple but can become inefficient for very large documents.

### 2. Context Window Limitations

Language models have limits on how much text they can process in a single request.

Because DocuMind currently relies on supplying document text directly, large documents may exceed the available context window.

This can result in:

- Incomplete processing.
- Missing information.
- Reduced answer quality.
- Failed or truncated responses.

### 3. AI Hallucinations

AI-generated responses are not guaranteed to be completely accurate.

The language model may occasionally:

- Generate incorrect information.
- Misinterpret document content.
- Miss important details.
- Produce information that is not explicitly present in the document.

Users should verify important information against the original document.

### 4. Free Model Availability

The configured `openrouter/free` route depends on the availability of free models through OpenRouter.

Potential limitations include:

- Rate limits.
- Temporary model unavailability.
- Daily usage restrictions.
- Variable response quality.
- Different behavior depending on the underlying model.

For example, free-model usage limits can result in HTTP `429` responses.

### 5. PDF Text Extraction Limitations

PDF text extraction depends on the document's internal structure and formatting.

Documents containing scanned pages, images, unusual layouts, or complex formatting may not produce accurate extracted text.

The current implementation should not be considered a complete OCR solution.

### 6. No Guaranteed Extraction Accuracy

Structured information extraction depends on the language model's interpretation of the document.

Some information may be missed, incorrectly classified, or returned in an incomplete format.

Bilingual extraction can also vary in quality, particularly for complex Nepali documents.

### 7. No Dedicated Document Versioning

The current system is primarily designed around uploading and processing documents rather than maintaining a complete document version history.

### 8. No Formal Security or Accuracy Certification

DocuMind is a development project and has not undergone formal security certification, independent AI evaluation, or compliance auditing.

It should not be relied upon as the sole source of truth for legal, financial, medical, or other high-stakes decisions.

---

## Getting Started

Follow these steps to run DocuMind locally.

### Prerequisites

Make sure you have:

- Node.js installed.
- npm installed.
- A Supabase account.
- A Supabase project with PostgreSQL and Authentication configured.
- An OpenRouter account and API key.

### 1. Clone the Repository

```bash
git clone https://github.com/Aditehh/integration.git
```

Navigate into the actual Next.js application directory:

```bash
cd integration/llm-integration
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the Next.js application root directory.

Add the required environment variables:

```env
DATABASE_URL="your_supabase_postgresql_connection_string"

NEXT_PUBLIC_SUPABASE_URL="your_supabase_project_url"

NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="your_supabase_publishable_key"

OPENROUTER_API_KEY="your_openrouter_api_key"
```

See [Environment Variables](#environment-variables) for details.

### 4. Configure the Database

Make sure your Supabase PostgreSQL database is configured and the required database schema is available.

Use the Prisma configuration and migration workflow included in the project to manage database changes.

### 5. Start the Development Server

```bash
npm run dev
```

Open your browser and navigate to:

```text
http://localhost:3000
```

---

## Environment Variables

DocuMind requires the following environment variables.

| Variable                               | Description                                 | Exposure    |
| -------------------------------------- | ------------------------------------------- | ----------- |
| `DATABASE_URL`                         | PostgreSQL connection string used by Prisma | Server only |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project URL                        | Public      |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key used by the client | Public      |
| `OPENROUTER_API_KEY`                   | API key used to access OpenRouter           | Server only |

### Important Security Notes

- Never commit your `.env` file to GitHub.
- Never expose `OPENROUTER_API_KEY` in frontend code.
- Keep database credentials private.
- Use environment variables in your deployment platform.
- The Supabase publishable key is intended for client-side use, but database access must still be protected through proper authorization and database policies.

---

## Running Locally

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Run the production build locally:

```bash
npm run start
```

---

## Deployment

DocuMind is deployed using **Vercel**.

The live application is available at:

[**https://documind-explain.vercel.app/**](https://documind-explain.vercel.app/)

The project uses:

- GitHub for source-code hosting.
- Vercel for application deployment.
- Supabase for authentication and PostgreSQL database hosting.
- OpenRouter for AI model access.

Environment variables must also be configured in the Vercel project settings.

---

## Future Improvements

There are several areas where DocuMind can be improved.

Potential future enhancements include:

- Implementing a RAG pipeline for better document retrieval.
- Adding document chunking and embedding generation.
- Integrating a vector database for semantic search.
- Improving support for large PDF documents.
- Adding OCR support for scanned PDFs.
- Improving AI response accuracy and source grounding.
- Adding references to specific pages or sections in AI responses.
- Supporting additional document formats.
- Improving Nepali language understanding and extraction accuracy.
- Adding document version management.
- Improving error handling and API rate-limit management.
- Adding automated tests and monitoring.
- Introducing more advanced document-management features.

These improvements would help make DocuMind more scalable, reliable, and useful for working with complex documents.

---

## Project Status

**DocuMind is an ongoing personal development project.**

The core application includes authentication, document management, AI-powered document chat, summarization, and structured information extraction.

The project is also an opportunity to explore and gain practical experience with:

- Full-stack development using Next.js.
- TypeScript and React.
- REST API development.
- Relational database design.
- Prisma ORM.
- Supabase authentication.
- AI integration using LLM APIs.
- PDF processing.
- Cloud deployment using Vercel.

The application is actively evolving, and some features and improvements remain planned.

---

## Author

**Aditya Aryal**

GitHub: [@Aditehh](https://github.com/Aditehh)

---

## Acknowledgements

- [OpenRouter](https://openrouter.ai/) — Language model API access.
- [Supabase](https://supabase.com/) — Authentication and PostgreSQL database.
- [Vercel](https://vercel.com/) — Application deployment.
- [Next.js](https://nextjs.org/) — Full-stack React framework.
- [Prisma](https://www.prisma.io/) — Database ORM.
- [Tailwind CSS](https://tailwindcss.com/) — Styling.
- [shadcn/ui](https://ui.shadcn.com/) — UI components.

---

\<p align="center">   Built with curiosity, code, and AI.   \<br />   \<strong>DocuMind — Your documents. Your intelligence.\</strong> \</p>
