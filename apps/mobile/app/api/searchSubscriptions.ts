// apps/mobile/app/api/searchSubscriptions.ts
export type SearchResult = {
    id: string;
    name: string;
    category?: string;
    price?: number | null; // monthly price USD (nullable)
    logo?: string | null;   // remote url if available
  };
  
  const POPULAR_SERVICES: SearchResult[] = [
    { id: "netflix", name: "Netflix", category: "Streaming", price: 15.49 },
    { id: "spotify", name: "Spotify", category: "Music", price: 9.99 },
    { id: "hulu", name: "Hulu", category: "Streaming", price: 7.99 },
    { id: "youtube", name: "YouTube Premium", category: "Video", price: 11.99 },
    { id: "discord", name: "Discord Nitro", category: "Communication", price: 9.99 },
    { id: "adobe", name: "Adobe Creative Cloud", category: "Software", price: 52.99 },
    { id: "dropbox", name: "Dropbox", category: "Storage", price: 11.99 },
    { id: "notion", name: "Notion", category: "Productivity", price: 4.00 },
    // add more as you'd like
  ];
  
  export async function searchSubscriptions(query: string): Promise<SearchResult[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    // naive filter
    return POPULAR_SERVICES.filter((s) => s.name.toLowerCase().includes(q) || (s.category || "").toLowerCase().includes(q));
  }
  