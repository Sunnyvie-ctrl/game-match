"use client";

import { useState } from "react";

type Props = {
  onSend: (message: string) => void;
};

export default function ChatInput({ onSend }: Props) {
  const [input, setInput] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!input.trim()) return;

    onSend(input);

    setInput("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex gap-2"
    >
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter games you like..."
        className="flex-1 rounded-lg border p-3"
      />

      <button
        type="submit"
        className="rounded-lg bg-black px-4 py-2 text-white"
      >
        Send
      </button>
    </form>
  );
}