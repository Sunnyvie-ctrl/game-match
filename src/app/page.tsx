"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

type Message = {
  id?: string;
  role: string;
  content: string;
};

type Conversation = {
  id: string;
  title?: string | null;
  messages: Message[];
};

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);

  const [conversationId, setConversationId] =
    useState<string | null>(null);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [selected?.messages.length]);

  async function loadConversations() {
    try {
      const res = await fetch("/api/conversations");
      const data = await res.json();

      setConversations(data);
    } catch (error) {
      console.error("Failed to load conversations", error);
    }
  }

  async function openConversation(id: string) {
    const res = await fetch(`/api/conversations/${id}`);

    if (!res.ok) {
      console.error("Failed to load conversation");
      return;
    }

    const data = await res.json();

    setSelected(data);
    setConversationId(data.id);
  }

  async function handleSend() {
    if (!input.trim()) return;

    setError("");

    const userMessage: Message = {
      role: "user",
      content: input,
    };

    setSelected((prev) => {
      if (!prev) {
        return {
          id: "temp",
          messages: [userMessage],
        };
      }

      return {
        ...prev,
        messages: [...prev.messages, userMessage],
      };
    });

    const currentInput = input;

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: currentInput,
          conversationId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      if (!conversationId) {
        setConversationId(data.conversationId);
      }

      const assistantMessage: Message = {
        role: "assistant",
        content: data.reply,
      };

      setSelected((prev) => {
        if (!prev) return null;

        return {
          ...prev,
          id: data.conversationId,
          messages: [...prev.messages, assistantMessage],
        };
      });

      await loadConversations();
    } catch (error) {
      console.error(error);

      setError("Failed to send message.");
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    setConversationId(null);

    setSelected({
      id: "new",
      messages: [],
    });

    setError("");
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-80 border-r bg-gray-100 p-4 text-black">
        <button
          onClick={startNewChat}
          className="mb-4 w-full rounded bg-black px-4 py-2 text-white hover:bg-gray-800"
        >
          + New Chat
        </button>

        <h2 className="mb-4 text-xl font-bold">
          Conversations
        </h2>

        <div className="space-y-2">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => openConversation(c.id)}
              className="cursor-pointer rounded p-2 hover:bg-gray-200"
            >
              {c.title || `Chat ${c.id.slice(0, 6)}`}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex flex-1 flex-col bg-white text-black">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          {selected?.messages?.length ? (
            selected.messages.map((message, index) => (
              <div
                key={index}
                className={`mb-4 ${
                  message.role === "user"
                    ? "text-right"
                    : "text-left"
                }`}
              >
                <div
                  className={`inline-block max-w-[75%] rounded-lg p-3 ${
                    message.role === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-black"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <ReactMarkdown
                      components={{
                        h2: ({ children }) => (
                          <h2 className="mb-2 text-xl font-bold">{children}</h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="mt-3 mb-2 text-lg font-semibold">{children}</h3>
                        ),
                        ul: ({ children }) => (
                          <ul className="ml-5 list-disc">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="ml-5 list-decimal">{children}</ol>
                        ),
                        p: ({ children }) => (
                          <p className="mb-2">{children}</p>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-bold">{children}</strong>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  ) : (
                    message.content
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="mt-20 text-center text-gray-500">
              Start a new conversation and ask for game
              recommendations.
            </div>
          )}

          {loading && (
            <div className="animate-pulse text-gray-500">
              AI is thinking...
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          {error && (
            <div className="mb-2 text-red-500">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell me games you like..."
              className="flex-1 rounded border bg-white p-3 text-black outline-none focus:ring-2 focus:ring-blue-500"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSend();
                }
              }}
            />

            <button
              onClick={handleSend}
              disabled={loading}
              className="rounded bg-black px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}