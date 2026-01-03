import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Watchlist from "@/pages/Watchlist";
import History from "@/pages/History";
import Settings from "@/pages/Settings";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useState } from "react";


function Router() {
  const [currentPage, setCurrentPage] = useState<'home' | 'watchlist' | 'history' | 'settings'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchStrategy, setSearchStrategy] = useState('');

  const handleSelectQuery = (query: string, strategy: string) => {
    setSearchQuery(query);
    setSearchStrategy(strategy);
    setCurrentPage('home');
  };

  return (
    <>
      {currentPage === 'home' && (
        <Home 
          onWatchlistClick={() => setCurrentPage('watchlist')}
          onHistoryClick={() => setCurrentPage('history')}
          onSettingsClick={() => setCurrentPage('settings')}
          initialQuery={searchQuery}
          initialStrategy={searchStrategy}
          onQueryChange={(q, s) => {
            setSearchQuery(q);
            setSearchStrategy(s);
          }}
        />
      )}
      {currentPage === 'watchlist' && (
        <Watchlist onBack={() => setCurrentPage('home')} />
      )}
      {currentPage === 'history' && (
        <History 
          onBack={() => setCurrentPage('home')}
          onSelectQuery={handleSelectQuery}
        />
      )}
      {currentPage === 'settings' && (
        <Settings onBack={() => setCurrentPage('home')} />
      )}
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        switchable={true}
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
