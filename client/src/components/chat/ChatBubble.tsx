import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export function ChatBubble({ role, content, isStreaming }: ChatBubbleProps) {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"} mb-6`}
    >
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? "flex-row-reverse" : "flex-row"} gap-3 items-end`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${
          isUser 
            ? "bg-gradient-to-tr from-blue-500 to-blue-300 text-white" 
            : "bg-secondary text-secondary-foreground border border-border/50"
        }`}>
          {isUser ? "U" : "J"}
        </div>

        {/* Bubble */}
        <div className={`px-5 py-3.5 rounded-2xl shadow-sm relative ${
          isUser 
            ? "bg-primary text-primary-foreground rounded-br-sm" 
            : "bg-secondary text-secondary-foreground rounded-bl-sm border border-border/40"
        }`}>
          <div className="prose prose-sm md:prose-base max-w-none dark:prose-invert">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content || (isStreaming ? "● ● ●" : "")}
            </ReactMarkdown>
          </div>
          
          {isStreaming && (
            <motion.span 
              animate={{ opacity: [0.4, 1, 0.4] }} 
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="inline-block ml-1 w-2 h-4 bg-current opacity-50"
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}
