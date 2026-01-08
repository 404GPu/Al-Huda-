
import React, { useState } from 'react';
import Layout from './components/Layout';
import Home from './components/Home';
import QuranExplorer from './components/QuranExplorer';
import TasbihCounter from './components/TasbihCounter';
import ScholarChat from './components/ScholarChat';
import QiblaFinder from './components/QiblaFinder';
import { View } from './types';

const App: React.FC = () => {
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
      case 'duas':
        return (
          <div className="text-center py-20 animate-fadeIn">
            <i className="fa-solid fa-hands-praying text-6xl text-emerald-200 mb-6"></i>
            <h2 className="text-2xl font-bold text-stone-800">Dua Library</h2>
            <p className="text-stone-500 mt-2">Coming soon in the next update!</p>
          </div>
        );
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

export default App;
