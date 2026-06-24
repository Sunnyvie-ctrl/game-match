import { Message as MessageType } from "@/types/chat";

type Props = {
  message: MessageType;
};

export default function Message({ message }: Props) {
  const isUser = message.role === "user";

  return (
    <div
      className={`max-w-xl rounded-xl p-4 ${
        isUser
          ? "ml-auto bg-blue-600 text-white"
          : "bg-gray-200 text-black"
      }`}
    >
      {message.content}
    </div>
  );
}