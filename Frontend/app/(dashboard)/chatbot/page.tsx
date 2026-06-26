import ChatbotClient from "@/components/chatbot/ChatbotClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chatbot AI — NotePay",
  description: "Dapatkan saran keuangan personal berdasarkan pola belanjamu.",
};

export default function ChatbotPage() {
  return <ChatbotClient />;
}
