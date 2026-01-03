import { useState, useMemo, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  TrendingUp, 
  Filter, 
  RefreshCw,
  LayoutDashboard,
  Star,
  Settings,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AddToWatchlistDialog from '@/components/AddToWatchlistDialog';
import type { WatchlistItem } from '@/lib/watchlist';

export interface StockInfo {
  Code: string;
  Name: string;
  ClosingPrice: string;
  MonthlyAveragePrice: string;
  PE: string;
  Yield: string;
  PB: string;
  addedAt?: number;
}

interface HomeProps {
  onWatchlistClick?: () => void;
  onHistoryClick?: () => void;
  onSettingsClick?: () => void;
  initialQuery?: string;
  initialStrategy?: string;
  onQueryChange?: (query: string, strategy: string) => void;
}

export default function Home({
  onWatchlistClick,
  onHistoryClick,
  onSettingsClick,
  initialQuery = '',
  initialStrategy = '',
  onQueryChange,
}: HomeProps = {}) {
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'Code' | 'PE' | 'Yield' | 'PB'>(initialStrategy as any || 'Code');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [watchlistDialogOpen, setWatchlistDialogOpen] = useState(false);
  const [selectedStockForWatchlist, setSelectedStockForWatchlist] = useState<WatchlistItem | null>(null);

  const { data: stocks = [], isLoading, refetch } = trpc.stocks.list.useQuery();

  useEffect(() => {
    if (initialQuery) {
      setSearchTerm(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    const now = new Date();
    const y = String(now.getFullYear());
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const today = `${y}-${m}-${d}`;
    const last = localStorage.getItem('lastRefreshDate');
    if (last !== today) {
      refetch();
      localStorage.setItem('lastRefreshDate', today);
    }
    const interval = setInterval(() => {
      const n = new Date();
      const yy = String(n.getFullYear());
      const mm = String(n.getMonth() + 1).padStart(2, '0');
      const dd = String(n.getDate()).padStart(2, '0');
      const current = `${yy}-${mm}-${dd}`;
      const prev = localStorage.getItem('lastRefreshDate');
      if (prev !== current) {
        refetch();
        localStorage.setItem('lastRefreshDate', current);
      }
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refetch]);

  const toggleSort = (key: typeof sortBy) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      if (key === 'Yield') {
        setSortOrder('desc');
      } else {
        setSortOrder('asc');
      }
    }
    onQueryChange?.(searchTerm, key);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    onQueryChange?.(value, sortBy);
    if (value.trim()) {
      const history = localStorage.getItem('searchHistory');
      const items = history ? JSON.parse(history) : [];
      const newItem = {
        id: Date.now().toString(),
        query: value,
        strategy: sortBy,
        timestamp: Date.now(),
      };
      const updated = [newItem, ...items].slice(0, 20);
      localStorage.setItem('searchHistory', JSON.stringify(updated));
    }
  };

  const filteredStocks = useMemo(() => {
    let filtered = stocks.filter(s => 
      s.Code.includes(searchTerm) || 
      s.Name.includes(searchTerm)
    );

    if (sortBy === 'Yield') {
      filtered.sort((a, b) => {
        const valA = a.Yield === 'N/A' ? -1 : parseFloat(a.Yield);
        const valB = b.Yield === 'N/A' ? -1 : parseFloat(b.Yield);
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });
    } else if (sortBy === 'PE') {
      filtered.sort((a, b) => {
        const numA = parseFloat(a.PE as any);
        const numB = parseFloat(b.PE as any);
        const valA = Number.isFinite(numA) ? numA : (sortOrder === 'asc' ? Infinity : -Infinity);
        const valB = Number.isFinite(numB) ? numB : (sortOrder === 'asc' ? Infinity : -Infinity);
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });
    } else if (sortBy === 'PB') {
      filtered.sort((a, b) => {
        const valA = a.PB === 'N/A' ? Infinity : parseFloat(a.PB);
        const valB = b.PB === 'N/A' ? Infinity : parseFloat(b.PB);
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });
    }

    return filtered.slice(0, 50);
  }, [stocks, searchTerm, sortBy, sortOrder]);

  const handleAddToWatchlist = (stock: StockInfo) => {
    setSelectedStockForWatchlist({
      Code: stock.Code,
      Name: stock.Name,
      ClosingPrice: stock.ClosingPrice,
      PE: stock.PE,
      Yield: stock.Yield,
      PB: stock.PB,
      addedAt: Date.now(),
    });
    setWatchlistDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <TrendingUp className="text-primary-foreground w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Forexify 台股策略指南</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isLoading}>
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </header>

      <main className="container">
        <section className="mb-8">
          <div className="relative overflow-hidden rounded-2xl aspect-[21/9] mb-6">
            <img 
              src="/images/hero-bg.jpg" 
              alt="Hero" 
              className="object-cover w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4">
              <p className="text-white/80 text-sm font-medium">市場動態</p>
              <h2 className="text-white text-xl font-bold">掌握即時數據，精準選股</h2>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="搜尋代碼或名稱..." 
                className="pl-9 rounded-xl border-none bg-muted/50 focus-visible:ring-primary"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" className="rounded-xl border-none bg-muted/50">
              <Filter className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <Badge 
              variant={sortBy === 'Yield' ? 'default' : 'secondary'} 
              className="px-4 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
              onClick={() => toggleSort('Yield')}
            >
              高殖利率 {sortBy === 'Yield' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Badge>
            <Badge 
              variant={sortBy === 'PE' ? 'default' : 'secondary'} 
              className="px-4 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
              onClick={() => toggleSort('PE')}
            >
              低本益比 {sortBy === 'PE' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Badge>
            <Badge 
              variant={sortBy === 'PB' ? 'default' : 'secondary'} 
              className="px-4 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
              onClick={() => toggleSort('PB')}
            >
              低淨值比 {sortBy === 'PB' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Badge>
            <Badge 
              variant="secondary" 
              className="px-4 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
            >
              天羅地網
            </Badge>
            <Badge 
              variant="secondary" 
              className="px-4 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
            >
              績優籌碼股
            </Badge>
            <Badge 
              variant="secondary" 
              className="px-4 py-1.5 rounded-full cursor-pointer whitespace-nowrap"
            >
              低估成長股
            </Badge>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">熱門個股</h3>
            <span className="text-xs text-muted-foreground">顯示前 50 筆</span>
          </div>

          <div className="space-y-3 pb-24">
            <AnimatePresence mode="popLayout">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-24 bg-muted/30 animate-pulse rounded-2xl" />
                ))
              ) : filteredStocks.length > 0 ? (
                filteredStocks.map((stock) => (
                  <motion.div
                    key={stock.Code}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="border-none shadow-sm hover:shadow-md transition-shadow rounded-2xl overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold text-xs">
                              {stock.Code}
                            </div>
                            <div>
                              <h4 className="font-bold">{stock.Name}</h4>
                              <p className="text-xs text-muted-foreground">收盤: {stock.ClosingPrice}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold">
                              {stock.ClosingPrice}
                            </div>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/20 text-primary">
                              PE: {stock.PE}
                            </Badge>
                          </div>
                          <button
                            onClick={() => handleAddToWatchlist(stock)}
                            className="ml-2 p-1"
                          >
                            <Star className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50">
                          <div className="text-center">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">殖利率</p>
                            <p className="text-sm font-semibold">{stock.Yield}%</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">本益比</p>
                            <p className="text-sm font-semibold">{stock.PE}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">淨值比</p>
                            <p className="text-sm font-semibold">{stock.PB}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">找不到符合條件的股票</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t border-border px-6 py-3 z-50">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <NavItem icon={<LayoutDashboard className="w-6 h-6" />} label="選股" active />
          <NavItem icon={<Star className="w-6 h-6" />} label="自選" onClick={onWatchlistClick} />
          <NavItem icon={<History className="w-6 h-6" />} label="歷史" onClick={onHistoryClick} />
          <NavItem icon={<Settings className="w-6 h-6" />} label="設定" onClick={onSettingsClick} />
        </div>
      </nav>

      <AddToWatchlistDialog
        open={watchlistDialogOpen}
        onOpenChange={setWatchlistDialogOpen}
        item={selectedStockForWatchlist}
      />
    </div>
  );
}

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

function NavItem({ icon, label, active = false, onClick }: NavItemProps) {
  return (
    <div 
      className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
      onClick={onClick}
    >
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </div>
  );
}
