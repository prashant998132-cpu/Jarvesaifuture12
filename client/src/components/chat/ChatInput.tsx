import { useState, useRef, useEffect } from "react";
import { Mic, Paperclip, Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleMic = () => {
    if (isListening) {
      setIsListening(false);
      // In a real app, stop SpeechRecognition here
      return;
    }

    // Mock web speech API functionality
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0])
            .map((result) => result.transcript)
            .join("");
          setInput(transcript);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);
        
        recognition.start();
      } else {
        alert("Speech recognition not supported in this browser.");
      }
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  return (
    <div className="p-4 bg-gradient-to-t from-background via-background to-transparent pt-10">
      <div className="max-w-4xl mx-auto relative group">
        <form 
          onSubmit={handleSubmit}
          className="flex items-end gap-2 bg-secondary/80 backdrop-blur-md border border-border/50 rounded-3xl p-2 shadow-lg transition-all focus-within:ring-2 focus-within:ring-primary/20 focus-within:bg-secondary"
        >
          <button 
            type="button" 
            className="p-3 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message JARVIS..."
            className="w-full max-h-[120px] min-h-[44px] bg-transparent border-none outline-none resize-none py-3 px-2 text-foreground placeholder:text-muted-foreground"
            rows={1}
            disabled={disabled}
          />

          {input.trim() ? (
            <motion.button 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              type="submit"
              disabled={disabled}
              className="p-3 m-1 bg-primary text-primary-foreground rounded-full shadow-md hover:shadow-lg hover:bg-primary/90 transition-all disabled:opacity-50"
            >
              {disabled ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </motion.button>
          ) : (
            <button 
              type="button"
              onClick={toggleMic}
              className={`p-3 m-1 rounded-full transition-all ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Mic className="w-5 h-5" />
            </button>
          )}
        </form>
        <div className="text-center mt-2 text-xs text-muted-foreground">
          JARVIS can make mistakes. Consider verifying important information.
        </div>
      </div>
    </div>
  );
}
