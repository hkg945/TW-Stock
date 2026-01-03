import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { getAllWatchlists, addToWatchlist, createWatchlist } from '@/lib/watchlist';
import type { WatchlistItem, Watchlist } from '@/lib/watchlist';

interface AddToWatchlistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: WatchlistItem | null;
}

export default function AddToWatchlistDialog({
  open,
  onOpenChange,
  item,
}: AddToWatchlistDialogProps) {
  const [watchlists, setWatchlists] = useState<Watchlist[]>(getAllWatchlists());
  const [selectedListId, setSelectedListId] = useState<string>(watchlists[0]?.id || '');
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newListName, setNewListName] = useState('');

  const handleAddToList = () => {
    if (!item || !selectedListId) return;

    const success = addToWatchlist(selectedListId, item);
    if (success) {
      onOpenChange(false);
      setNewListName('');
      setIsCreatingNew(false);
    }
  };

  const handleCreateNewList = () => {
    if (!newListName.trim()) return;

    const newList = createWatchlist(newListName);
    setWatchlists([...watchlists, newList]);
    setSelectedListId(newList.id);
    setNewListName('');
    setIsCreatingNew(false);
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>新增到關注列表</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* 股票資訊 */}
          <div className="bg-muted/50 rounded-xl p-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary font-bold text-xs">
                {item.Code}
              </div>
              <div>
                <p className="font-semibold text-sm">{item.Name}</p>
                <p className="text-xs text-muted-foreground">{item.ClosingPrice}</p>
              </div>
            </div>
          </div>

          {/* 列表選擇 */}
          {!isCreatingNew ? (
            <div className="space-y-2">
              <p className="text-sm font-semibold">選擇列表</p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {watchlists.map((list) => (
                  <button
                    key={list.id}
                    onClick={() => setSelectedListId(list.id)}
                    className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                      selectedListId === list.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm">{list.name}</p>
                        {list.description && (
                          <p className="text-xs text-muted-foreground">{list.description}</p>
                        )}
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {list.items.length}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setIsCreatingNew(true)}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors text-sm font-semibold text-muted-foreground hover:text-primary"
              >
                <Plus className="w-4 h-4" />
                建立新列表
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold">新列表名稱</p>
              <Input
                placeholder="例如：科技股、高股息..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                className="rounded-xl"
                autoFocus
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setNewListName('');
                  }}
                  className="flex-1"
                >
                  取消
                </Button>
                <Button
                  size="sm"
                  onClick={handleCreateNewList}
                  disabled={!newListName.trim()}
                  className="flex-1"
                >
                  建立
                </Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1"
          >
            取消
          </Button>
          <Button
            onClick={handleAddToList}
            disabled={!selectedListId || isCreatingNew}
            className="flex-1"
          >
            新增
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
