"use client";

import { useState } from "react";

import ChatInput from "./ChatInput";
import Message from "./Message";

import { Message as MessageType } from "@/types/chat";

export default function ChatWindow() {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSend(content: string) {
    const userMessage: MessageType = {
      role: "user",
      content,
    };

    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: content,
        }),
      });

      const data = await response.json();


    if (!response.ok) {
    alert(data.error);
    return;
    }

      const assistantMessage: MessageType = {
        role: "assistant",
        content: data.reply,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex h-screen max-w-3xl flex-col p-6">
      <div className="mb-4 flex-1 space-y-4 overflow-y-auto">
        {messages.map((message, index) => (
          <Message
            key={index}
            message={message}
          />
        ))}

        {loading && (
          <div className="text-sm text-gray-500">
            Thinking...
          </div>
        )}
      </div>

      <ChatInput onSend={handleSend} />
    </div>
  );
}