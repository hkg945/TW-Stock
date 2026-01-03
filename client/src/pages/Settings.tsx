import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  Settings as SettingsIcon,
  Moon,
  Sun,
  Bell,
  ChevronRight
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

interface SettingsProps {
  onBack: () => void;
}

export default function Settings({ onBack }: SettingsProps) {
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(true);

  useEffect(() => {
    // 從 localStorage 讀取設置
    const saved = localStorage.getItem('appSettings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        setNotifications(settings.notifications ?? true);
        setPriceAlerts(settings.priceAlerts ?? true);
      } catch (error) {
        console.error('Failed to parse settings:', error);
      }
    }
  }, []);

  const saveSettings = (key: string, value: boolean) => {
    const current = localStorage.getItem('appSettings');
    const settings = current ? JSON.parse(current) : {};
    settings[key] = value;
    localStorage.setItem('appSettings', JSON.stringify(settings));
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    saveSettings('notifications', newValue);
  };

  const handlePriceAlertsToggle = () => {
    const newValue = !priceAlerts;
    setPriceAlerts(newValue);
    saveSettings('priceAlerts', newValue);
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
              <SettingsIcon className="w-5 h-5 text-primary" />
              <h1 className="text-xl font-bold tracking-tight">設置</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="mt-6">
          {/* Theme Section */}
          <div className="mb-6">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-3">
              外觀
            </h3>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                <div className="flex items-center justify-between p-4 border-b border-border/50">
                  <div className="flex items-center gap-3">
                    {theme === 'dark' ? (
                      <Moon className="w-5 h-5 text-primary" />
                    ) : (
                      <Sun className="w-5 h-5 text-primary" />
                    )}
                    <div>
                      <p className="font-semibold">主題</p>
                      <p className="text-xs text-muted-foreground">
                        {theme === 'dark' ? '深色模式' : '淺色模式'}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={toggleTheme}
                    className="rounded-lg"
                  >
                    切換
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notifications Section */}
          <div className="mb-6">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-3">
              通知
            </h3>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                <div className="flex items-center justify-between p-4 border-b border-border/50">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-semibold">推播通知</p>
                      <p className="text-xs text-muted-foreground">
                        {notifications ? '已啟用' : '已停用'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleNotificationsToggle}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      notifications ? 'bg-primary' : 'bg-muted'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-5" />
                    <div>
                      <p className="font-semibold">股價提醒</p>
                      <p className="text-xs text-muted-foreground">
                        {priceAlerts ? '已啟用' : '已停用'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handlePriceAlertsToggle}
                    disabled={!notifications}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      priceAlerts && notifications ? 'bg-primary' : 'bg-muted'
                    } ${!notifications ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        priceAlerts && notifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* About Section */}
          <div className="mb-6">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-3">
              關於
            </h3>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm">應用程式版本</p>
                    <p className="text-sm font-semibold">1.0.0</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm">資料來源</p>
                    <p className="text-sm font-semibold">臺灣證券交易所</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm">最後更新</p>
                    <p className="text-sm font-semibold">
                      {new Date().toLocaleDateString('zh-TW')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Help Section */}
          <div className="mb-6">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                  <div className="text-left">
                    <p className="font-semibold">幫助與支援</p>
                    <p className="text-xs text-muted-foreground">常見問題與聯絡方式</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
