import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Trash2,
  Clock,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface HistoryItem {
  id: string;
  query: string;
  strategy: string;
  timestamp: number;
}

interface HistoryProps {
  onBack: () => void;
  onSelectQuery: (query: string, strategy: string) => void;
}

export default function History({ onBack, onSelectQuery }: HistoryProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    // 從 localStorage 讀取搜尋歷史
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (error) {
        console.error('Failed to parse history:', error);
      }
    }
  }, []);

  const removeFromHistory = (id: string) => {
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('searchHistory', JSON.stringify(updated));
  };

  const clearHistory = () => {
    if (confirm('確定要清空所有搜尋歷史嗎？')) {
      setHistory([]);
      localStorage.removeItem('searchHistory');
    }
  };

  const getStrategyLabel = (strategy: string) => {
    const labels: Record<string, string> = {
      'Yield': '高殖利率',
      'PE': '低本益比',
      'PB': '低淨值比',
      'TianLuoDiWang': '天羅地網',
      'JingYouChouMa': '績優籌碼股',
      'LowEstimateGrowth': '低估成長股',
    };
    return labels[strategy] || strategy;
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <h1 className="text-xl font-bold tracking-tight">搜尋歷史</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="mt-6">
          {history.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">最近 {history.length} 筆搜尋</h3>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={clearHistory}
                  className="text-destructive border-destructive/50 hover:bg-destructive/10"
                >
                  清空
                </Button>
              </div>

              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {history.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card 
                        className="border-none shadow-sm hover:shadow-md transition-shadow rounded-2xl overflow-hidden cursor-pointer"
                        onClick={() => {
                          onSelectQuery(item.query, item.strategy);
                          onBack();
                        }}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <Search className="w-5 h-5" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-bold">{item.query || '（無搜尋詞）'}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                                    {getStrategyLabel(item.strategy)}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground">
                                    {new Date(item.timestamp).toLocaleString('zh-TW')}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFromHistory(item.id);
                              }}
                              className="text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">還沒有搜尋歷史</p>
              <Button variant="outline" onClick={onBack}>
                返回選股
              </Button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
