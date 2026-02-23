import { Link, useLocation } from "wouter";
import { useConversations, useCreateConversation, useDeleteConversation } from "@/hooks/use-chat";
import { Plus, MessageSquare, Link2, Blocks, LayoutDashboard, Settings, Trash2, Loader2, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useTheme } from "@/hooks/use-theme";

export function Sidebar({ mobileOpen, setMobileOpen }: { mobileOpen?: boolean; setMobileOpen?: (val: boolean) => void }) {
  const [location, setLocation] = useLocation();
  const { data: conversations, isLoading } = useConversations();
  const createMutation = useCreateConversation();
  const deleteMutation = useDeleteConversation();
  const { theme, toggleTheme } = useTheme();

  const handleNewChat = () => {
    createMutation.mutate("New Chat", {
      onSuccess: (data) => {
        setLocation(`/chat/${data.id}`);
        if (setMobileOpen) setMobileOpen(false);
      }
    });
  };

  const navItems = [
    { icon: MessageSquare, label: "Chat", path: "/" },
    { icon: Link2, label: "Quick Links", path: "/links" },
    { icon: Blocks, label: "Connected Apps", path: "/apps" },
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full w-full bg-[hsl(var(--sidebar-bg))] border-r border-sidebar-border">
      {/* Brand / New Chat */}
      <div className="p-4 flex flex-col gap-4 border-b border-sidebar-border/50">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-primary/20 shadow-sm">
              <img src="/jarvis-avatar.png" alt="JARVIS" className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
              JARVIS
            </span>
          </div>
          <button onClick={toggleTheme} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        
        <button
          onClick={handleNewChat}
          disabled={createMutation.isPending}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-primary text-primary-foreground font-medium shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50"
        >
          {createMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          <span>New Chat</span>
        </button>
      </div>

      {/* Main Navigation */}
      <div className="p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.path || (item.path === '/' && location.startsWith('/chat/'));
          return (
            <Link key={item.path} href={item.path} onClick={() => setMobileOpen?.(false)}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                isActive 
                  ? 'bg-secondary text-secondary-foreground font-medium' 
                  : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
              }`}>
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto px-3 py-2 no-scrollbar">
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-3 mt-4">
          Recent Chats
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-1">
            {conversations?.map((chat) => (
              <div key={chat.id} className="group flex items-center justify-between rounded-xl hover:bg-secondary/50 transition-colors">
                <Link href={`/chat/${chat.id}`} onClick={() => setMobileOpen?.(false)}>
                  <div className={`flex-1 truncate px-3 py-2.5 text-sm cursor-pointer ${
                    location === `/chat/${chat.id}` ? 'text-primary font-medium' : 'text-muted-foreground group-hover:text-foreground'
                  }`}>
                    {chat.title}
                  </div>
                </Link>
                <button 
                  onClick={() => deleteMutation.mutate(chat.id)}
                  className="p-2 opacity-0 group-hover:opacity-100 hover:text-destructive transition-all mr-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {conversations?.length === 0 && (
              <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                No recent conversations.
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* User Profile Mock */}
      <div className="p-4 border-t border-sidebar-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/80 to-purple-500 flex items-center justify-center text-white font-bold shadow-sm">
            U
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">User</span>
            <span className="text-xs text-muted-foreground">Pro Plan</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-72 h-screen flex-shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen?.(false)}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="md:hidden fixed inset-y-0 left-0 w-72 z-50 shadow-2xl"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
