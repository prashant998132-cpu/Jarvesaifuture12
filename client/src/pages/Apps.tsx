import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Menu, CheckCircle2, Blocks, Calendar, HardDrive, Image as ImageIcon } from "lucide-react";
import { useApps, useConnectApp, useDisconnectApp } from "@/hooks/use-apps";
import { motion } from "framer-motion";

const AVAILABLE_APPS = [
  { id: 'google_calendar', name: 'Google Calendar', desc: 'Auto-add events when you mention meetings.', icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 'drive', name: 'Google Drive', desc: 'Read and summarize documents instantly.', icon: HardDrive, color: 'text-green-500', bg: 'bg-green-500/10' },
  { id: 'canva', name: 'Canva', desc: 'Create designs via Canva Connect API.', icon: ImageIcon, color: 'text-purple-500', bg: 'bg-purple-500/10' },
];

export default function Apps() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: connectedApps } = useApps();
  const connectMutation = useConnectApp();
  const disconnectMutation = useDisconnectApp();

  const handleConnect = (providerId: string) => {
    // Mock OAuth flow
    connectMutation.mutate({ provider: providerId, token: "mock_oauth_token_" + Date.now() });
  };

  const isConnected = (providerId: string) => {
    return connectedApps?.some(app => app.provider === providerId);
  };

  const getAppId = (providerId: string) => {
    return connectedApps?.find(app => app.provider === providerId)?.id;
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <header className="glass sticky top-0 z-30 px-6 py-4 flex items-center gap-4">
          <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 -ml-2 rounded-full hover:bg-secondary">
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <Blocks className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">Connected Apps</h1>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            
            <div className="bg-gradient-to-r from-primary/10 to-transparent p-6 rounded-3xl border border-primary/20">
              <h2 className="text-xl font-semibold mb-2 text-foreground">Extend JARVIS Capabilities</h2>
              <p className="text-muted-foreground text-sm max-w-2xl">
                Connect your favorite tools using secure OAuth 2.0. JARVIS will automatically use these apps when relevant to your requests, without you needing to specify them.
              </p>
            </div>

            <div className="grid gap-4">
              {AVAILABLE_APPS.map((app) => {
                const connected = isConnected(app.id);
                const dbId = getAppId(app.id);

                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    key={app.id} 
                    className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl border transition-all ${
                      connected ? 'bg-card border-primary/30 shadow-md shadow-primary/5' : 'bg-card border-border/50 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${app.bg}`}>
                        <app.icon className={`w-7 h-7 ${app.color}`} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{app.name}</h3>
                        <p className="text-sm text-muted-foreground">{app.desc}</p>
                      </div>
                    </div>

                    <div className="flex items-center md:justify-end gap-3">
                      {connected ? (
                        <>
                          <span className="flex items-center gap-1.5 text-sm font-medium text-green-600 bg-green-500/10 px-3 py-1.5 rounded-full">
                            <CheckCircle2 className="w-4 h-4" /> Connected
                          </span>
                          <button 
                            onClick={() => dbId && disconnectMutation.mutate(dbId)}
                            className="text-sm text-muted-foreground hover:text-destructive px-3 py-1.5 rounded-full hover:bg-destructive/10 transition-colors"
                          >
                            Revoke
                          </button>
                        </>
                      ) : (
                        <button 
                          onClick={() => handleConnect(app.id)}
                          disabled={connectMutation.isPending}
                          className="bg-foreground text-background hover:bg-foreground/90 px-6 py-2.5 rounded-xl font-medium shadow-sm transition-all active:scale-95 disabled:opacity-50"
                        >
                          Connect
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="text-center py-8 opacity-50">
              <p className="text-sm font-medium">Coming soon</p>
              <p className="text-xs mt-1">Gmail • Notion • Slack • GitHub • Spotify</p>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
