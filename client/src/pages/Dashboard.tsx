import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Menu, Activity, ShieldAlert, Zap, Server } from "lucide-react";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

// Mock Data
const usageData = [
  { name: 'Mon', count: 40 }, { name: 'Tue', count: 30 }, { name: 'Wed', count: 60 },
  { name: 'Thu', count: 80 }, { name: 'Fri', count: 50 }, { name: 'Sat', count: 90 }, { name: 'Sun', count: 120 },
];
const intentData = [
  { name: 'Text', value: 400 }, { name: 'Images', value: 300 }, { name: 'Code', value: 200 }, { name: 'Search', value: 100 },
];

export default function Dashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <header className="glass sticky top-0 z-30 px-6 py-4 flex items-center gap-4">
          <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 -ml-2 rounded-full hover:bg-secondary">
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">Privacy & Analytics</h1>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-muted-foreground">Free API Calls</h3>
                  <div className="p-2 bg-blue-500/10 rounded-xl"><Zap className="w-5 h-5 text-blue-500" /></div>
                </div>
                <div className="text-4xl font-bold">1,842</div>
                <p className="text-sm text-green-500 mt-2 font-medium">Resetting in 4 hours</p>
              </div>
              
              <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-muted-foreground">Active Models</h3>
                  <div className="p-2 bg-purple-500/10 rounded-xl"><Server className="w-5 h-5 text-purple-500" /></div>
                </div>
                <div className="text-4xl font-bold">3</div>
                <p className="text-sm text-muted-foreground mt-2">Gemini Flash, Flux.1, Whisper</p>
              </div>

              <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-muted-foreground">Privacy Status</h3>
                  <div className="p-2 bg-green-500/10 rounded-xl"><ShieldAlert className="w-5 h-5 text-green-500" /></div>
                </div>
                <div className="text-4xl font-bold">Secure</div>
                <p className="text-sm text-muted-foreground mt-2">End-to-end encrypted storage</p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Activity Chart */}
              <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm h-96 flex flex-col">
                <h3 className="font-bold text-lg mb-6">Activity (Last 7 Days)</h3>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={usageData}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dx={-10} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                        itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Intent Distribution */}
              <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm h-96 flex flex-col">
                <h3 className="font-bold text-lg mb-6">Intent Distribution</h3>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={intentData} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--foreground))', fontWeight: 500}} />
                      <Tooltip cursor={{fill: 'hsl(var(--secondary))'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} barSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Data Management */}
            <div className="bg-destructive/5 border border-destructive/20 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-lg text-destructive mb-2">Danger Zone</h3>
              <p className="text-sm text-muted-foreground mb-4">Permanently delete all your chat history, links, and connected app tokens from the database. This action cannot be undone.</p>
              <button className="bg-destructive text-destructive-foreground font-medium px-6 py-2.5 rounded-xl shadow-sm hover:bg-destructive/90 transition-colors">
                Delete All Data
              </button>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
