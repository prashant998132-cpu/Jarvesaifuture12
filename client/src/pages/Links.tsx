import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Menu, Plus, Star, ExternalLink, Trash2, Search, Link2 } from "lucide-react";
import { useLinks, useCreateLink, useDeleteLink, useUpdateLink } from "@/hooks/use-chat"; // Reusing the mock import for simplicity, assume it's use-links.ts in real
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

// Types override just for this file since we mocked the imports above
import { useLinks as useLinksReal, useCreateLink as useCreateLinkReal, useUpdateLink as useUpdateLinkReal, useDeleteLink as useDeleteLinkReal } from "@/hooks/use-links";

export default function Links() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  
  const { data: links, isLoading } = useLinksReal();
  const createMutation = useCreateLinkReal();
  const updateMutation = useUpdateLinkReal();
  const deleteMutation = useDeleteLinkReal();

  const [newUrl, setNewUrl] = useState("");

  const categories = ["All", "Work", "Tools", "Learning", "AI Tools", "Entertainment"];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;
    
    // In a real app, backend extracts title/favicon. Here we mock it.
    createMutation.mutate({
      url: newUrl,
      title: newUrl.replace("https://", "").split("/")[0],
      category: "Tools",
      isFavorite: false,
      tags: []
    }, {
      onSuccess: () => setNewUrl("")
    });
  };

  const filteredLinks = links?.filter(l => 
    (category === "All" || l.category === category) &&
    (l.title.toLowerCase().includes(search.toLowerCase()) || l.url.toLowerCase().includes(search.toLowerCase()))
  ).sort((a, b) => (b.clickCount || 0) - (a.clickCount || 0)); // Rank by clicks

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <header className="glass sticky top-0 z-30 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 -ml-2 rounded-full hover:bg-secondary">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold tracking-tight">Smart Quick Links</h1>
          </div>
          
          <div className="hidden md:flex relative max-w-sm w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search across all links..." 
              className="w-full bg-secondary pl-9 pr-4 py-2 rounded-full border border-transparent focus:border-primary/30 focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm"
            />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto space-y-8">
            
            {/* Add Link Section */}
            <section className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" /> Add New Link
              </h2>
              <form onSubmit={handleAdd} className="flex gap-3">
                <input 
                  value={newUrl} onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://example.com" 
                  className="flex-1 bg-secondary px-4 py-3 rounded-xl border border-transparent focus:border-primary/30 outline-none transition-all"
                />
                <button 
                  type="submit" disabled={createMutation.isPending}
                  className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium shadow-md shadow-primary/20 hover:shadow-lg transition-all disabled:opacity-50"
                >
                  Save
                </button>
              </form>
              <p className="text-xs text-muted-foreground mt-3">JARVIS will automatically categorize and extract metadata.</p>
            </section>

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
              {categories.map(c => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all ${
                    category === c 
                      ? "bg-foreground text-background shadow-md" 
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Link Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoading ? (
                Array(6).fill(0).map((_, i) => (
                  <div key={i} className="bg-secondary/50 rounded-2xl h-32 animate-pulse" />
                ))
              ) : filteredLinks?.map((link) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  key={link.id}
                  className="group bg-card border border-border/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:border-primary/20 flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-xl shadow-sm border border-border/50">
                        {link.favicon ? <img src={link.favicon} alt="" className="w-6 h-6" /> : <Link2 className="w-5 h-5 text-muted-foreground" />}
                      </div>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => updateMutation.mutate({ id: link.id, isFavorite: !link.isFavorite })}
                          className={`p-1.5 rounded-md transition-colors ${link.isFavorite ? 'text-yellow-500' : 'text-muted-foreground hover:bg-secondary'}`}
                        >
                          <Star className="w-4 h-4" fill={link.isFavorite ? "currentColor" : "none"} />
                        </button>
                        <button 
                          onClick={() => deleteMutation.mutate(link.id)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-semibold text-foreground line-clamp-1 mb-1">{link.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">{link.url}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground bg-secondary px-2 py-1 rounded-md">
                      {link.category}
                    </span>
                    <a 
                      href={link.url} target="_blank" rel="noreferrer"
                      onClick={() => updateMutation.mutate({ id: link.id, clickCount: (link.clickCount || 0) + 1, lastClickedAt: new Date().toISOString() })}
                      className="text-primary hover:bg-primary/10 p-1.5 rounded-md transition-colors flex items-center gap-1 text-xs font-medium"
                    >
                      Visit <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </motion.div>
              ))}
              
              {filteredLinks?.length === 0 && (
                <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-3xl">
                  No links found in this category.
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
