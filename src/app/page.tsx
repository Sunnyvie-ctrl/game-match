"use client";

import { useEffect, useState } from "react";

type Message = {
  id?: string;
  role: string;
  content: string;
};

type Conversation = {
  id: string;
  messages: Message[];
};

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);

  const [conversationId, setConversationId] =
    useState<string | null>(null);

  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  async function loadConversations() {
    const res = await fetch("/api/conversations");
    const data = await res.json();

    setConversations(data);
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

    const userMessage: Message = {
      role: "user",
      content: input,
    };

    // optimistic UI update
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
        alert(data.error);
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
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-80 border-r p-4">
        <button
          onClick={startNewChat}
          className="mb-4 w-full rounded bg-black px-4 py-2 text-white"
        >
          + New Chat
        </button>

        <h2 className="mb-4 text-xl font-bold">
          Conversations
        </h2>

        {conversations.map((c) => (
          <div
            key={c.id}
            className="cursor-pointer rounded p-2 hover:bg-gray-100"
            onClick={() => openConversation(c.id)}
          >
            Chat {c.id.slice(0, 6)}
          </div>
        ))}
      </div>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col">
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
                  className={`inline-block rounded-lg p-3 ${
                    message.role === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-black"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))
          ) : (
            <div className="mt-20 text-center text-gray-500">
              Start a new conversation
            </div>
          )}

          {loading && (
            <div className="text-gray-500">
              AI is thinking...
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell me games you like..."
              className="flex-1 rounded border p-3"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSend();
                }
              }}
            />

            <button
              onClick={handleSend}
              className="rounded bg-black px-4 py-2 text-white"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}