export interface WatchlistItem {
  Code: string;
  Name: string;
  ClosingPrice: string;
  PE: string;
  Yield: string;
  PB: string;
  addedAt: number;
}

export interface Watchlist {
  id: string;
  name: string;
  description?: string;
  items: WatchlistItem[];
  createdAt: number;
  updatedAt: number;
}

const WATCHLISTS_KEY = 'watchlists';
const DEFAULT_WATCHLIST_ID = 'default';

/**
 * 初始化預設的關注列表
 */
export function initializeWatchlists(): void {
  const existing = localStorage.getItem(WATCHLISTS_KEY);
  if (!existing) {
    const defaultList: Watchlist = {
      id: DEFAULT_WATCHLIST_ID,
      name: '我的關注',
      description: '預設關注列表',
      items: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    localStorage.setItem(WATCHLISTS_KEY, JSON.stringify([defaultList]));
  }
}

/**
 * 取得所有關注列表
 */
export function getAllWatchlists(): Watchlist[] {
  const data = localStorage.getItem(WATCHLISTS_KEY);
  if (!data) {
    initializeWatchlists();
    return getAllWatchlists();
  }
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

/**
 * 取得指定 ID 的關注列表
 */
export function getWatchlistById(id: string): Watchlist | null {
  const lists = getAllWatchlists();
  return lists.find(list => list.id === id) || null;
}

/**
 * 新增股票到指定列表
 */
export function addToWatchlist(listId: string, item: WatchlistItem): boolean {
  const lists = getAllWatchlists();
  const list = lists.find(l => l.id === listId);
  if (!list) return false;

  const exists = list.items.some(i => i.Code === item.Code);
  if (!exists) {
    list.items.push(item);
    list.updatedAt = Date.now();
    localStorage.setItem(WATCHLISTS_KEY, JSON.stringify(lists));
    return true;
  }
  return false;
}

/**
 * 從列表中移除股票
 */
export function removeFromWatchlist(listId: string, code: string): boolean {
  const lists = getAllWatchlists();
  const list = lists.find(l => l.id === listId);
  if (!list) return false;

  const initialLength = list.items.length;
  list.items = list.items.filter(item => item.Code !== code);
  
  if (list.items.length < initialLength) {
    list.updatedAt = Date.now();
    localStorage.setItem(WATCHLISTS_KEY, JSON.stringify(lists));
    return true;
  }
  return false;
}

/**
 * 建立新的關注列表
 */
export function createWatchlist(name: string, description?: string): Watchlist {
  const lists = getAllWatchlists();
  const newList: Watchlist = {
    id: `list_${Date.now()}`,
    name,
    description,
    items: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  lists.push(newList);
  localStorage.setItem(WATCHLISTS_KEY, JSON.stringify(lists));
  return newList;
}

/**
 * 刪除關注列表
 */
export function deleteWatchlist(id: string): boolean {
  if (id === DEFAULT_WATCHLIST_ID) return false; // 不允許刪除預設列表

  const lists = getAllWatchlists();
  const filtered = lists.filter(l => l.id !== id);
  
  if (filtered.length < lists.length) {
    localStorage.setItem(WATCHLISTS_KEY, JSON.stringify(filtered));
    return true;
  }
  return false;
}

/**
 * 重新命名關注列表
 */
export function renameWatchlist(id: string, newName: string): boolean {
  const lists = getAllWatchlists();
  const list = lists.find(l => l.id === id);
  if (!list) return false;

  list.name = newName;
  list.updatedAt = Date.now();
  localStorage.setItem(WATCHLISTS_KEY, JSON.stringify(lists));
  return true;
}

/**
 * 清空列表中的所有股票
 */
export function clearWatchlist(id: string): boolean {
  const lists = getAllWatchlists();
  const list = lists.find(l => l.id === id);
  if (!list) return false;

  list.items = [];
  list.updatedAt = Date.now();
  localStorage.setItem(WATCHLISTS_KEY, JSON.stringify(lists));
  return true;
}
