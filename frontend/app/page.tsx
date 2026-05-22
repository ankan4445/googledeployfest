import ChatInterface from "@/components/ChatInterface";

export default function Home() {
  return (
    <main className="flex flex-col h-screen max-w-3xl mx-auto px-4 py-6">
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold">G</div>
          <div>
            <h1 className="text-xl font-semibold">
              {process.env.NEXT_PUBLIC_APP_TITLE || "DeployFest AI Agent"}
            </h1>
            <p className="text-xs text-gray-400">Powered by Vertex AI · Gemini 1.5 Pro · Google Cloud</p>
          </div>
        </div>
      </header>
      <ChatInterface />
    </main>
  );
}
