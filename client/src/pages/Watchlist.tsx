import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Trash2,
  Star,
  Plus,
  Edit2,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getAllWatchlists, 
  deleteWatchlist, 
  renameWatchlist, 
  removeFromWatchlist,
  clearWatchlist,
  createWatchlist,
  initializeWatchlists,
} from '@/lib/watchlist';
import type { Watchlist } from '@/lib/watchlist';

interface WatchlistProps {
  onBack: () => void;
}

export default function WatchlistPage({ onBack }: WatchlistProps) {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    initializeWatchlists();
    const lists = getAllWatchlists();
    setWatchlists(lists);
    if (lists.length > 0 && !selectedListId) {
      setSelectedListId(lists[0].id);
    }
  }, []);

  const currentList = watchlists.find(l => l.id === selectedListId);

  const handleCreateNewList = () => {
    if (!newListName.trim()) return;
    const newList = createWatchlist(newListName);
    setWatchlists([...watchlists, newList]);
    setSelectedListId(newList.id);
    setNewListName('');
    setIsCreatingNew(false);
  };

  const handleDeleteList = (id: string) => {
    if (confirm('確定要刪除此列表嗎？')) {
      if (deleteWatchlist(id)) {
        const updated = getAllWatchlists();
        setWatchlists(updated);
        if (selectedListId === id) {
          setSelectedListId(updated[0]?.id || null);
        }
      }
    }
  };

  const handleRenameList = (id: string) => {
    if (!editingName.trim()) return;
    if (renameWatchlist(id, editingName)) {
      const updated = getAllWatchlists();
      setWatchlists(updated);
      setEditingListId(null);
      setEditingName('');
    }
  };

  const handleRemoveStock = (code: string) => {
    if (selectedListId && removeFromWatchlist(selectedListId, code)) {
      const updated = getAllWatchlists();
      setWatchlists(updated);
    }
  };

  const handleClearList = () => {
    if (!selectedListId) return;
    if (confirm('確定要清空此列表中的所有股票嗎？')) {
      if (clearWatchlist(selectedListId)) {
        const updated = getAllWatchlists();
        setWatchlists(updated);
      }
    }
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
              <Star className="w-5 h-5 text-primary fill-primary" />
              <h1 className="text-xl font-bold tracking-tight">關注列表</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        {/* 列表選擇標籤 */}
        <section className="mt-4 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {watchlists.map((list) => (
              <button
                key={list.id}
                onClick={() => setSelectedListId(list.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-all ${
                  selectedListId === list.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {list.name}
                <Badge variant="outline" className="ml-2 text-xs">
                  {list.items.length}
                </Badge>
              </button>
            ))}
            <button
              onClick={() => setIsCreatingNew(true)}
              className="px-4 py-2 rounded-full whitespace-nowrap font-medium bg-muted/50 text-muted-foreground hover:bg-muted transition-all flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              新增
            </button>
          </div>
        </section>

        {/* 建立新列表對話框 */}
        <Dialog open={isCreatingNew} onOpenChange={setIsCreatingNew}>
          <DialogContent className="w-[90vw] max-w-sm rounded-2xl">
            <DialogHeader>
              <DialogTitle>建立新列表</DialogTitle>
            </DialogHeader>
            <Input
              placeholder="列表名稱"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              className="rounded-xl"
              autoFocus
            />
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreatingNew(false);
                  setNewListName('');
                }}
                className="flex-1"
              >
                取消
              </Button>
              <Button
                onClick={handleCreateNewList}
                disabled={!newListName.trim()}
                className="flex-1"
              >
                建立
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 列表內容 */}
        {currentList ? (
          <section>
            {/* 列表標題和操作 */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                {editingListId === currentList.id ? (
                  <div className="flex gap-2">
                    <Input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="rounded-xl"
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={() => handleRenameList(currentList.id)}
                      className="px-3"
                    >
                      保存
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg">{currentList.name}</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingListId(currentList.id);
                        setEditingName(currentList.name);
                      }}
                      className="h-6 w-6"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
              {currentList.items.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearList}
                  className="text-destructive border-destructive/50 hover:bg-destructive/10"
                >
                  清空
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDeleteList(currentList.id)}
                disabled={currentList.id === 'default'}
                className="ml-2 text-destructive border-destructive/50 hover:bg-destructive/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                刪除列表
              </Button>
            </div>

            {/* 股票列表 */}
            {currentList.items.length > 0 ? (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {currentList.items.map((item) => (
                    <motion.div
                      key={item.Code}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className="border-none shadow-sm hover:shadow-md transition-shadow rounded-2xl overflow-hidden">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold text-xs">
                                {item.Code}
                              </div>
                              <div className="flex-1">
                                <h4 className="font-bold">{item.Name}</h4>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(item.addedAt).toLocaleDateString('zh-TW')}
                                </p>
                              </div>
                            </div>
                            <div className="text-right mr-2">
                              <div className="text-lg font-bold">
                                {item.ClosingPrice}
                              </div>
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/20 text-primary">
                                PE: {item.PE}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveStock(item.Code)}
                              className="text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50">
                            <div className="text-center">
                              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">殖利率</p>
                              <p className="text-sm font-semibold">{item.Yield}%</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">本益比</p>
                              <p className="text-sm font-semibold">{item.PE}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">淨值比</p>
                              <p className="text-sm font-semibold">{item.PB}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-16">
                <Star className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">此列表中還沒有股票</p>
                <Button variant="outline" onClick={onBack}>
                  返回選股
                </Button>
              </div>
            )}
          </section>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground">沒有關注列表</p>
          </div>
        )}
      </main>
    </div>
  );
}
