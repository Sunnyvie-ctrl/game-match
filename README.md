# GameMatch AI

GameMatch AI is a chatbot-powered web application that recommends video games based on a user's preferences. Users can start multiple conversations, receive personalized recommendations from a Large Language Model (LLM), and revisit previous chats at any time.

This project was developed using Next.js, Prisma, PostgreSQL, and an AI API.

---

## Features

- AI-powered game recommendations
- Chat interface similar to ChatGPT
- Conversation history
- Automatic chat titles
- Multiple chat sessions
- PostgreSQL database storage
- Responsive and modern UI
- Context-aware conversations (AI remembers previous messages)

---

## Technologies Used

### Frontend
- Next.js 16
- React
- TypeScript
- Tailwind CSS
- React Markdown

### Backend
- Next.js API Routes
- Prisma ORM
- PostgreSQL (Neon)

### AI
- OpenAI-compatible API (currently using Groq with Llama 3.3 70B)

---

## Project Structure

```
src/
│
├── app/
│   ├── api/
│   │   ├── recommend/
│   │   ├── conversations/
│   │   └── conversations/[id]/
│   │
│   ├── page.tsx
│   └── globals.css
│
├── components/
│
├── lib/
│   ├── ai.ts
│   ├── prisma.ts
│   └── systemPrompt.ts
│
└── types/

prisma/
│
├── schema.prisma
└── migrations/
```

---

## Database Schema

### Conversation

| Field | Type |
|---------|------|
| id | String |
| title | String |
| createdAt | DateTime |

### Message

| Field | Type |
|---------|------|
| id | String |
| role | String |
| content | String |
| createdAt | DateTime |
| conversationId | String |

A Conversation contains many Messages.

---

## Installation

Clone the repository

```bash
git clone <repository-url>
```

Install dependencies

```bash
npm install
```

Create an environment file

```
.env.local
```

Example:

```env
DATABASE_URL=your_database_url

GROQ_API_KEY=your_api_key
```

Run Prisma migration

```bash
npx prisma migrate dev
```

Start the development server

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

## How It Works

1. User types a message.
2. The backend stores the message in PostgreSQL.
3. Previous messages from the conversation are loaded.
4. The conversation history is sent to the AI model.
5. The AI generates personalized recommendations.
6. The response is saved in the database.
7. The frontend displays the reply.

---

## AI Prompt

The application instructs the AI to:

- Recommend games based on user preferences.
- Explain why each recommendation fits.
- Avoid repeating previous recommendations.
- Ask follow-up questions when needed.
- Return responses formatted in Markdown.

---

## Current Limitations

- User authentication is not implemented.
- Streaming responses are not supported.
- Images and game covers are not included.
- Recommendations depend on the chosen AI model.

---

## Future Improvements

- User login and authentication
- Streaming AI responses
- Game cover images
- Steam API integration
- Search and filtering
- Delete conversations
- Rename conversations
- Export chat history
- Dark mode
- Mobile optimization

---

## Author

Developed as a university project to explore Generative AI applications using modern web technologies.