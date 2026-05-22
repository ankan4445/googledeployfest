"use client";

import type { AgentStep } from "./ChatInterface";

interface Message {
  role: "user" | "model";
  content: string;
  steps?: AgentStep[];
}

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
      {/* Tool call steps — only for model messages */}
      {!isUser && message.steps && message.steps.length > 1 && (
        <div className="w-full space-y-1 mb-1">
          {message.steps
            .filter((s) => s.type !== "response")
            .map((step, i) => (
              <div
                key={i}
                className="flex items-start gap-2 text-xs text-gray-400 bg-gray-900 border border-gray-800 rounded-lg px-3 py-2"
              >
                <span className="shrink-0 font-mono text-yellow-500">
                  {step.type === "tool_call" ? "⚙ call" : "← result"}
                </span>
                <span className="font-semibold text-gray-300 shrink-0">{step.toolName}</span>
                <span className="truncate opacity-70">{step.content}</span>
              </div>
            ))}
        </div>
      )}

      {/* Message bubble */}
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-blue-600 text-white rounded-br-sm"
            : "bg-gray-800 text-gray-100 rounded-bl-sm"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}
