
import React, { useState, useEffect } from 'react';
import { Surah, Ayah } from '../types';

const QuranExplorer: React.FC = () => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch("https://api.alquran.cloud/v1/surah")
      .then(res => res.json())
      .then(data => {
        setSurahs(data.data);
        setLoading(false);
      });
  }, []);

  const loadSurah = (surah: Surah) => {
    setSelectedSurah(surah);
    setLoading(true);
    fetch(`https://api.alquran.cloud/v1/surah/${surah.number}`)
      .then(res => res.json())
      .then(data => {
        setAyahs(data.data.ayahs);
        setLoading(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
  };

  const filteredSurahs = surahs.filter(s => 
    s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.name.includes(searchQuery)
  );

  if (selectedSurah) {
    return (
      <div className="animate-fadeIn">
        <button 
          onClick={() => setSelectedSurah(null)}
          className="mb-6 flex items-center gap-2 text-emerald-600 font-bold hover:underline"
        >
          <i className="fa-solid fa-arrow-left"></i>
          Back to Surah List
        </button>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100 mb-8 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-4xl font-quran mb-2">{selectedSurah.name}</h2>
            <p className="text-2xl font-bold text-stone-800">{selectedSurah.englishName}</p>
            <p className="text-stone-500">{selectedSurah.englishNameTranslation} • {selectedSurah.numberOfAyahs} Ayahs</p>
          </div>
          <i className="fa-solid fa-book-open absolute -bottom-4 -right-4 text-stone-50 text-9xl"></i>
        </div>

        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-20">
               <i className="fa-solid fa-spinner fa-spin text-3xl text-emerald-500"></i>
            </div>
          ) : (
            ayahs.map(ayah => (
              <div key={ayah.number} className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 hover:border-emerald-100 transition-colors group">
                <div className="flex justify-between items-start mb-6">
                  <span className="w-10 h-10 bg-emerald-100 text-emerald-700 flex items-center justify-center rounded-full font-bold text-sm">
                    {ayah.numberInSurah}
                  </span>
                  <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="text-stone-400 hover:text-emerald-600"><i className="fa-solid fa-play"></i></button>
                    <button className="text-stone-400 hover:text-emerald-600"><i className="fa-solid fa-bookmark"></i></button>
                    <button className="text-stone-400 hover:text-emerald-600"><i className="fa-solid fa-share"></i></button>
                  </div>
                </div>
                <p className="text-right text-3xl font-quran leading-[3.5rem] text-stone-800 mb-4" dir="rtl">
                  {ayah.text}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-stone-800 mb-4">The Holy Quran</h2>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search by Surah name (e.g. Al-Fatiha)..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"></i>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">
           <i className="fa-solid fa-spinner fa-spin text-3xl text-emerald-500"></i>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSurahs.map(surah => (
            <button
              key={surah.number}
              onClick={() => loadSurah(surah)}
              className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-stone-100 hover:border-emerald-300 hover:shadow-md transition-all text-left"
            >
              <div className="w-12 h-12 flex-shrink-0 bg-emerald-50 text-emerald-700 flex items-center justify-center rounded-xl font-bold">
                {surah.number}
              </div>
              <div className="flex-1">
                <p className="font-bold text-stone-800">{surah.englishName}</p>
                <p className="text-xs text-stone-400 uppercase tracking-wider">{surah.revelationType} • {surah.numberOfAyahs} Ayahs</p>
              </div>
              <div className="text-right">
                <p className="font-quran text-lg text-emerald-800">{surah.name}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuranExplorer;
