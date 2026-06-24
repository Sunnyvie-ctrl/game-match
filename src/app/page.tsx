"use client";

import { useEffect, useState } from "react";

type Message = {
  id: string;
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

  useEffect(() => {
    fetch("/api/conversations")
      .then((res) => res.json())
      .then(setConversations);
  }, []);

  async function openConversation(id: string) {
    const res = await fetch(`/api/conversations/${id}`);
    const data = await res.json();
    setSelected(data);
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-1/3 border-r p-4">
        <h2 className="text-xl font-bold mb-4">Chats</h2>

        {conversations.map((c) => (
          <div
            key={c.id}
            className="p-2 cursor-pointer hover:bg-gray-100"
            onClick={() => openConversation(c.id)}
          >
            Chat {c.id.slice(0, 6)}
          </div>
        ))}
      </div>

      {/* Chat view */}
      <div className="flex-1 p-4">
        {selected ? (
          <>
            <h2 className="text-xl font-bold mb-4">
              Conversation {selected.id.slice(0, 6)}
            </h2>

            <div className="space-y-4">
              {selected.messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.role === "user"
                      ? "text-right"
                      : "text-left"
                  }
                >
                  <div
                    className={
                      m.role === "user"
                        ? "bg-blue-500 text-white inline-block p-2 rounded"
                        : "bg-gray-200 inline-block p-2 rounded"
                    }
                  >
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div>Select a conversation</div>
        )}
      </div>
    </div>
  );
}