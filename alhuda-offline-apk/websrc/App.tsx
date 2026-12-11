
import React, { useState } from 'react';
import { ThemeProvider } from './ThemeContext';
import Layout from './components/Layout';
import Home from './components/Home';
import QuranExplorer from './components/QuranExplorer';
import TasbihCounter from './components/TasbihCounter';
import ScholarChat from './components/ScholarChat';
import QiblaFinder from './components/QiblaFinder';
import Settings from './components/Settings';
import Library from './components/Library';
import { View } from './types';

const AppContent: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('home');

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <Home onNavigate={setActiveView} />;
      case 'qibla':
        return <QiblaFinder />;
      case 'quran':
        return <QuranExplorer />;
      case 'tasbih':
        return <TasbihCounter />;
      case 'scholar':
        return <ScholarChat />;
      case 'library':
      case 'duas':
        return <Library />;
      case 'settings':
        return <Settings />;
      default:
        return <Home onNavigate={setActiveView} />;
    }
  };

  return (
    <Layout activeView={activeView} onViewChange={setActiveView}>
      {renderView()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

export default App;
