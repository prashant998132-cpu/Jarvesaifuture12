import { useEffect, useRef, useState } from "react";
import { useRoute } from "wouter";
import { Menu } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatInput } from "@/components/chat/ChatInput";
import { useConversation, useSendMessage } from "@/hooks/use-chat";
import { motion } from "framer-motion";

export default function Chat() {
  const [match, params] = useRoute("/chat/:id");
  const isDefaultRoute = useRoute("/")[0];
  const conversationId = match ? parseInt(params.id) : null;
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useConversation(conversationId);
  const { sendMessage, isStreaming, streamingContent } = useSendMessage(conversationId);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [data?.messages, streamingContent]);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      
      <main className="flex-1 flex flex-col relative min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden glass sticky top-0 z-30 px-4 py-3 flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="p-2 -ml-2 rounded-full hover:bg-secondary">
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-semibold truncate">{data?.conversation.title || "JARVIS"}</span>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 no-scrollbar" ref={scrollRef}>
          <div className="max-w-4xl mx-auto">
            {!conversationId && isDefaultRoute ? (
              <div className="h-full flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}
                  className="w-24 h-24 mb-6 rounded-3xl bg-gradient-to-tr from-primary to-blue-400 flex items-center justify-center shadow-2xl shadow-primary/20"
                >
                  <span className="text-4xl text-white font-bold">J</span>
                </motion.div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">How can I help you today?</h1>
                <p className="text-muted-foreground max-w-md">
                  Select a chat from the sidebar or create a new one to begin your autonomous session.
                </p>
              </div>
            ) : isLoading ? (
              <div className="flex justify-center items-center h-full min-h-[50vh]">
                <div className="flex gap-2">
                  <motion.div className="w-3 h-3 rounded-full bg-primary" animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
                  <motion.div className="w-3 h-3 rounded-full bg-primary" animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
                  <motion.div className="w-3 h-3 rounded-full bg-primary" animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
                </div>
              </div>
            ) : (
              <>
                {data?.messages.map((msg, idx) => (
                  <ChatBubble key={msg.id || idx} role={msg.role as "user" | "assistant"} content={msg.content} />
                ))}
                
                {isStreaming && (
                  <ChatBubble role="assistant" content={streamingContent} isStreaming={true} />
                )}
              </>
            )}
          </div>
        </div>

        {/* Input Area */}
        {conversationId && (
          <div className="absolute bottom-0 left-0 right-0 z-20">
            <ChatInput onSend={sendMessage} disabled={isStreaming} />
          </div>
        )}
      </main>
    </div>
  );
}
