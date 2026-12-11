
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Surah, Ayah, BookmarkedAyah } from '../types';
import { haptics } from '../services/haptics';
import { useLongPress } from '../hooks/useLongPress';

interface AyahWithAudio extends Ayah {
  audio: string;
}

export const QuranExplorer: React.FC = () => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [ayahs, setAyahs] = useState<AyahWithAudio[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<'list' | 'bookmarks'>('list');
  const [longPressAyah, setLongPressAyah] = useState<AyahWithAudio | BookmarkedAyah | null>(null);
  
  // Book-specific States
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState<'next' | 'prev' | null>(null);
  
  // Bookmarks View States
  const [bookmarkSearchQuery, setBookmarkSearchQuery] = useState("");
  const [bookmarkSort, setBookmarkSort] = useState<'newest' | 'oldest' | 'order'>('newest');
  const [isGroupedBySurah, setIsGroupedBySurah] = useState(false);
  
  // Bookmarks State
  const [bookmarks, setBookmarks] = useState<BookmarkedAyah[]>(() => {
    const saved = localStorage.getItem('nur_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });

  // Audio State
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch("https://api.alquran.cloud/v1/surah")
      .then(res => res.json())
      .then(data => {
        setSurahs(data.data);
        setLoading(false);
      });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('nur_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const loadSurah = (surah: Surah) => {
    setSelectedSurah(surah);
    setLoading(true);
    setPlayingId(null);
    setProgress(0);
    setViewMode('list');
    setCurrentPage(0);
    
    fetch(`https://api.alquran.cloud/v1/surah/${surah.number}/editions/quran-uthmani,ar.alafasy`)
      .then(res => res.json())
      .then(data => {
        const combinedAyahs = data.data[0].ayahs.map((ayah: any, index: number) => ({
          ...ayah,
          audio: data.data[1].ayahs[index].audio
        }));
        setAyahs(combinedAyahs);
        setLoading(false);
      });
  };

  const toggleAudio = (ayah: AyahWithAudio | BookmarkedAyah) => {
    const uniqueId = ayah.number;
    if (playingId === uniqueId) {
      audioRef.current?.pause();
      setPlayingId(null);
      haptics.selection();
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      const audio = new Audio(ayah.audio);
      audioRef.current = audio;
      setPlayingId(uniqueId);
      haptics.medium();
      
      audio.ontimeupdate = () => {
        const pct = (audio.currentTime / audio.duration) * 100;
        setProgress(pct);
      };
      
      audio.onended = () => {
        setPlayingId(null);
        setProgress(0);
      };
      
      audio.play();
    }
  };

  const toggleBookmark = (ayah: AyahWithAudio) => {
    const isBookmarked = bookmarks.some(b => b.number === ayah.number);
    if (isBookmarked) {
      setBookmarks(bookmarks.filter(b => b.number !== ayah.number));
      haptics.light();
    } else if (selectedSurah) {
      const newBookmark: BookmarkedAyah = {
        ...ayah,
        surahNumber: selectedSurah.number,
        surahName: selectedSurah.englishName,
        dateSaved: Date.now()
      };
      setBookmarks([...bookmarks, newBookmark]);
      haptics.success();
    }
  };

  const removeBookmark = (id: number) => {
    haptics.light();
    setBookmarks(bookmarks.filter(b => b.number !== id));
  };

  const filteredSurahs = surahs.filter(s => 
    s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.name.includes(searchQuery)
  );

  const processedBookmarks = useMemo(() => {
    let result = bookmarks.filter(b => 
      b.text.toLowerCase().includes(bookmarkSearchQuery.toLowerCase()) ||
      b.surahName.toLowerCase().includes(bookmarkSearchQuery.toLowerCase())
    );
    result.sort((a, b) => {
      if (bookmarkSort === 'newest') return b.dateSaved - a.dateSaved;
      if (bookmarkSort === 'oldest') return a.dateSaved - b.dateSaved;
      if (bookmarkSort === 'order') {
        if (a.surahNumber !== b.surahNumber) return a.surahNumber - b.surahNumber;
        return a.numberInSurah - b.numberInSurah;
      }
      return 0;
    });
    return result;
  }, [bookmarks, bookmarkSearchQuery, bookmarkSort]);

  const groupedBookmarks = useMemo(() => {
    if (!isGroupedBySurah) return null;
    return processedBookmarks.reduce((groups, bookmark) => {
      const name = bookmark.surahName;
      if (!groups[name]) groups[name] = [];
      groups[name].push(bookmark);
      return groups;
    }, {} as Record<string, BookmarkedAyah[]>);
  }, [processedBookmarks, isGroupedBySurah]);

  // Page Flip logic
  const itemsPerPage = 1; // 1 ayah per page for the book view
  const totalPages = ayahs.length;

  const handleNextPage = () => {
    if (currentPage < totalPages - 1 && !isFlipping) {
      setIsFlipping('next');
      setTimeout(() => {
        setCurrentPage(prev => prev + 1);
        setIsFlipping(null);
      }, 600);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0 && !isFlipping) {
      setIsFlipping('prev');
      setTimeout(() => {
        setCurrentPage(prev => prev - 1);
        setIsFlipping(null);
      }, 600);
    }
  };

  const AyahPageContainer: React.FC<{
    ayah: AyahWithAudio | BookmarkedAyah;
    selectedSurah: Surah | null;
    isBookmarked: boolean;
    isCurrentPlaying: boolean;
    progress: number;
    toggleAudio: (ayah: AyahWithAudio | BookmarkedAyah) => void;
    toggleBookmark: (ayah: AyahWithAudio) => void;
    onLongPress: (ayah: AyahWithAudio | BookmarkedAyah) => void;
  }> = ({ ayah, selectedSurah, isBookmarked, isCurrentPlaying, progress, toggleAudio, toggleBookmark, onLongPress }) => {
    const lp = useLongPress({
      onLongPress: () => onLongPress(ayah),
      ms: 500
    });

    return (
      <div 
        {...lp}
        className="flex flex-col justify-between h-full p-8 md:p-12 bg-stone-50 dark:bg-[#131d16] text-stone-900 dark:text-stone-100 border-l border-stone-200/30 dark:border-stone-800/50 select-none cursor-pointer"
      >
        <div className="flex justify-between items-center mb-8">
          <span className="w-10 h-10 flex items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-amber-400 font-bold text-sm dark:border dark:border-emerald-800/60">
            {ayah.numberInSurah}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-stone-400 dark:text-stone-500 font-medium tracking-wide">Hold for options</span>
            <button 
              onClick={(e) => { e.stopPropagation(); toggleAudio(ayah); }}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isCurrentPlaying ? 'bg-amber-500 text-white' : 'bg-stone-200/50 dark:bg-stone-800/80 text-stone-600 dark:text-amber-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-amber-500 dark:hover:text-stone-950'}`}
            >
              <i className={`fa-solid ${isCurrentPlaying ? 'fa-pause' : 'fa-play ml-0.5'}`}></i>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); toggleBookmark(ayah as AyahWithAudio); }}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isBookmarked ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/60' : 'bg-stone-200/50 dark:bg-stone-800/80 text-stone-400 dark:text-stone-500 hover:text-amber-500'}`}
            >
              <i className="fa-solid fa-bookmark"></i>
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <p className="text-right text-3xl md:text-4xl font-quran leading-[4.5rem] md:leading-[5rem] mb-6 text-stone-900 dark:text-[#fef3c7]" dir="rtl">
            {ayah.text}
          </p>
          {isCurrentPlaying && (
            <div className="w-full h-1 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden mt-4">
              <div 
                className="h-full bg-emerald-500 dark:bg-amber-400 transition-all duration-300" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          )}
        </div>

        <div className="mt-8 pt-4 border-t border-stone-200/50 dark:border-stone-800/60 flex justify-between items-center text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest">
           <span>Nur Companion</span>
           <span>Page {ayah.numberInSurah} / {selectedSurah?.numberOfAyahs}</span>
        </div>
      </div>
    );
  };

  const renderAyahInBook = (ayah: AyahWithAudio | BookmarkedAyah, side: 'left' | 'right' | 'front' | 'back') => {
    const isBookmarked = bookmarks.some(b => b.number === ayah.number);
    const isCurrentPlaying = playingId === ayah.number;

    return (
      <AyahPageContainer
        ayah={ayah}
        selectedSurah={selectedSurah}
        isBookmarked={isBookmarked}
        isCurrentPlaying={isCurrentPlaying}
        progress={progress}
        toggleAudio={toggleAudio}
        toggleBookmark={toggleBookmark}
        onLongPress={(item) => setLongPressAyah(item)}
      />
    );
  };

  if (viewMode === 'bookmarks') {
    // Keeping bookmarks list simple for better accessibility
    return (
      <div className="animate-fadeIn">
        <button 
          onClick={() => {
            if (audioRef.current) audioRef.current.pause();
            setViewMode('list');
          }}
          className="mb-6 flex items-center gap-2 text-emerald-600 dark:text-amber-400 font-bold hover:underline"
        >
          <i className="fa-solid fa-arrow-left"></i>
          Back to Quran
        </button>
        <div className="bg-white dark:bg-[#121b14] rounded-3xl p-6 md:p-8 shadow-sm border border-stone-100 dark:border-stone-800">
           <h2 className="text-2xl font-bold mb-6 text-stone-800 dark:text-stone-100">Saved Verses</h2>
           {bookmarks.length === 0 ? (
             <div className="text-center py-20 text-stone-400 dark:text-stone-500">No bookmarks yet.</div>
           ) : (
             <div className="space-y-4">
               {processedBookmarks.map(b => (
                 <div key={b.number} className="p-4 bg-stone-50 dark:bg-[#18251b] rounded-xl border border-stone-100 dark:border-stone-800/80 flex justify-between items-center">
                   <div className="flex-1 mr-4">
                     <p className="text-right font-quran text-xl mb-2 text-stone-900 dark:text-[#fef3c7]" dir="rtl">{b.text.substring(0, 100)}...</p>
                     <p className="text-xs text-stone-400 dark:text-stone-500">Surah {b.surahName}, Verse {b.numberInSurah}</p>
                   </div>
                   <button onClick={() => removeBookmark(b.number)} className="text-red-400 hover:text-red-600 p-2"><i className="fa-solid fa-trash"></i></button>
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>
    );
  }

  if (selectedSurah) {
    return (
      <div className="animate-fadeIn flex flex-col items-center">
        <style>{`
          .book-container {
            perspective: 2000px;
            width: 100%;
            max-width: 900px;
            aspect-ratio: 4/3;
            margin: 2rem auto;
          }
          @media (max-width: 768px) {
            .book-container { aspect-ratio: 2/3; }
          }
          .book {
            position: relative;
            width: 100%;
            height: 100%;
            transform-style: preserve-3d;
            transition: transform 0.8s cubic-bezier(0.645, 0.045, 0.355, 1);
          }
          .page {
            position: absolute;
            width: 50%;
            height: 100%;
            top: 0;
            left: 50%;
            transform-style: preserve-3d;
            transform-origin: left center;
            transition: transform 0.6s cubic-bezier(0.645, 0.045, 0.355, 1);
            background: #fdfdfd;
            box-shadow: inset 3px 0 10px rgba(0,0,0,0.1);
          }
          .dark .page {
            background: #131d16;
            box-shadow: inset 3px 0 10px rgba(0,0,0,0.5);
          }
          @media (max-width: 768px) {
            .page { width: 100%; left: 0; transform-origin: left center; }
          }
          .page-front, .page-back {
            position: absolute;
            width: 100%;
            height: 100%;
            backface-visibility: hidden;
          }
          .page-back {
            transform: rotateY(180deg);
          }
          .flipping-next { transform: rotateY(-180deg); z-index: 50; }
          .flipping-prev { transform: rotateY(0deg); z-index: 50; }
          .static-left { left: 0; z-index: 10; border-right: 1px solid rgba(0,0,0,0.05); }
          .static-right { left: 50%; z-index: 5; }
          .dark .static-left { border-right: 1px solid rgba(255,255,255,0.05); }
          @media (max-width: 768px) {
            .static-left { display: none; }
            .static-right { left: 0; width: 100%; }
          }
          .book-shadow {
            box-shadow: 0 30px 60px -12px rgba(50, 50, 93, 0.25), 0 18px 36px -18px rgba(0, 0, 0, 0.3);
          }
          .dark .book-shadow {
            box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.7), 0 18px 36px -18px rgba(0, 0, 0, 0.8);
          }
        `}</style>

        <div className="w-full max-w-4xl flex justify-between items-center mb-6">
          <button 
            onClick={() => setSelectedSurah(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-amber-400 font-bold hover:underline"
          >
            <i className="fa-solid fa-arrow-left"></i>
            Library
          </button>
          <div className="text-center">
            <h2 className="text-xl font-bold text-stone-800 dark:text-stone-100">{selectedSurah.englishName}</h2>
            <p className="text-[10px] text-stone-400 dark:text-stone-500 uppercase tracking-widest">{selectedSurah.name}</p>
          </div>
          <button 
            onClick={() => setViewMode('bookmarks')}
            className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-2 text-sm"
          >
            <i className="fa-solid fa-bookmark"></i>
            Bookmarks
          </button>
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center gap-4">
             <i className="fa-solid fa-book-open-reader fa-spin text-4xl text-emerald-500 dark:text-amber-400"></i>
             <p className="text-stone-400 dark:text-stone-500 font-medium">Opening the sacred pages...</p>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            <div className="book-container">
              <div className="book">
                {/* Left Page (Static) - Only on Desktop */}
                <div className="page static-left book-shadow rounded-l-2xl overflow-hidden hidden md:block">
                  {currentPage > 0 ? renderAyahInBook(ayahs[currentPage - 1], 'left') : (
                    <div className="h-full bg-emerald-900 dark:bg-[#082218] islamic-pattern flex flex-col items-center justify-center p-12 text-white text-center">
                      <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mb-6 border border-amber-400/30">
                         <i className="fa-solid fa-mosque text-3xl text-amber-400"></i>
                      </div>
                      <h3 className="text-2xl font-quran mb-2 text-amber-200">{selectedSurah.name}</h3>
                      <p className="text-stone-300 italic text-sm">"The guidance for mankind."</p>
                    </div>
                  )}
                </div>

                {/* The Animated Flipping Page */}
                <div className={`page book-shadow rounded-r-2xl overflow-hidden ${isFlipping === 'next' ? 'flipping-next' : isFlipping === 'prev' ? 'flipping-prev' : ''}`}
                     style={{ zIndex: isFlipping ? 100 : 1 }}>
                  <div className="page-front">
                    {renderAyahInBook(ayahs[currentPage], 'front')}
                  </div>
                  <div className="page-back">
                    {isFlipping === 'next' && ayahs[currentPage + 1] ? renderAyahInBook(ayahs[currentPage + 1], 'back') : 
                     isFlipping === 'prev' && ayahs[currentPage - 1] ? renderAyahInBook(ayahs[currentPage - 1], 'back') : null}
                  </div>
                </div>

                {/* Right Page (Static Base) */}
                <div className="page static-right book-shadow rounded-r-2xl overflow-hidden">
                  {ayahs[currentPage + 1] ? renderAyahInBook(ayahs[currentPage + 1], 'right') : (
                    <div className="h-full bg-stone-100 dark:bg-[#111913] flex flex-col items-center justify-center p-12 text-stone-400 dark:text-stone-600 text-center">
                      <i className="fa-solid fa-star-and-crescent text-4xl mb-4 text-amber-500/50"></i>
                      <p className="font-bold uppercase tracking-widest text-[10px]">End of Surah</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center gap-12 mt-8">
              <button 
                onClick={handlePrevPage}
                disabled={currentPage === 0 || !!isFlipping}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${currentPage === 0 ? 'bg-stone-100 dark:bg-stone-900 text-stone-300 dark:text-stone-700 cursor-not-allowed' : 'bg-white dark:bg-[#152219] dark:border dark:border-stone-800 shadow-lg text-emerald-600 dark:text-amber-400 hover:scale-110 active:scale-95'}`}
              >
                <i className="fa-solid fa-chevron-left text-xl"></i>
              </button>
              
              <div className="text-center">
                <p className="text-xs font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest mb-1">Ayah</p>
                <p className="text-lg font-bold text-stone-800 dark:text-stone-100">{currentPage + 1} <span className="text-stone-300 dark:text-stone-700">/</span> {ayahs.length}</p>
              </div>

              <button 
                onClick={handleNextPage}
                disabled={currentPage >= totalPages - 1 || !!isFlipping}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${currentPage >= totalPages - 1 ? 'bg-stone-100 dark:bg-stone-900 text-stone-300 dark:text-stone-700 cursor-not-allowed' : 'bg-white dark:bg-[#152219] dark:border dark:border-stone-800 shadow-lg text-emerald-600 dark:text-amber-400 hover:scale-110 active:scale-95'}`}
              >
                <i className="fa-solid fa-chevron-right text-xl"></i>
              </button>
            </div>
            
            <p className="mt-8 text-[10px] text-stone-400 dark:text-stone-500 uppercase font-bold tracking-[0.2em]">Click controls or swipe to flip</p>
          </div>
        )}
      </div>
    );
  }

  // Library View (Surah List)
  return (
    <div className="animate-fadeIn pb-6">
      <div className="mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100">Holy Quran Library</h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">Explore all 114 Surahs with recitations and translations</p>
        </div>
        <button 
          onClick={() => setViewMode('bookmarks')}
          className="nur-card px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 text-amber-700 dark:text-amber-300 border border-amber-300/40 dark:border-amber-500/20 shadow-sm active:scale-95 transition-all text-xs"
        >
          <i className="fa-solid fa-bookmark text-amber-500"></i>
          My Bookmarks ({bookmarks.length})
        </button>
      </div>

      <div className="mb-6 relative group">
        <input 
          type="text" 
          placeholder="Search Surah by name (e.g. Al-Fatiha, Ya-Sin)..."
          className="w-full pl-12 pr-5 py-4 rounded-2xl nur-card text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 shadow-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all border border-stone-200 dark:border-stone-800"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 dark:text-amber-400 text-base"></i>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSurahs.map(surah => (
          <button
            key={surah.number}
            onClick={() => loadSurah(surah)}
            className="nur-card nur-card-hover flex items-center gap-4 p-5 shadow-sm hover:border-emerald-500 dark:hover:border-amber-400 text-left group overflow-hidden relative active:scale-[0.98]"
          >
            <div className="w-12 h-12 flex-shrink-0 bg-emerald-600/10 dark:bg-amber-400/15 text-emerald-700 dark:text-amber-300 border border-emerald-600/20 dark:border-amber-400/30 flex items-center justify-center rounded-xl font-extrabold text-base group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
              {surah.number}
            </div>
            <div className="flex-1 relative z-10">
              <p className="font-extrabold text-stone-900 dark:text-stone-100 group-hover:text-emerald-700 dark:group-hover:text-amber-300 transition-colors text-sm tracking-tight">{surah.englishName}</p>
              <p className="text-[10px] text-stone-400 dark:text-stone-500 uppercase tracking-wider font-bold mt-0.5">{surah.revelationType} • {surah.numberOfAyahs} Verses</p>
            </div>
            <div className="text-right relative z-10">
              <p className="font-quran text-2xl text-stone-800 dark:text-amber-100">{surah.name}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Long Press Ayah Quick Action Modal */}
      {longPressAyah && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#152219] rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 transform transition-all animate-slideUp">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-book-quran text-amber-500"></i>
                <h4 className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                  Verse Actions {selectedSurah ? `(${selectedSurah.englishName}:${longPressAyah.numberInSurah})` : ''}
                </h4>
              </div>
              <button 
                onClick={() => {
                  haptics.selection();
                  setLongPressAyah(null);
                }}
                className="w-7 h-7 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700"
              >
                <i className="fa-solid fa-xmark text-xs"></i>
              </button>
            </div>

            <div className="p-3 bg-stone-50 dark:bg-stone-900/60 rounded-2xl border border-stone-200/50 dark:border-stone-800">
              <p className="text-right font-quran text-xl text-stone-900 dark:text-amber-100 leading-relaxed truncate" dir="rtl">
                {longPressAyah.text}
              </p>
            </div>

            <div className="space-y-2">
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(longPressAyah.text);
                    haptics.success();
                    setLongPressAyah(null);
                  } catch (e) {}
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-copy text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Copy Arabic Text</span>
              </button>

              <button
                onClick={async () => {
                  try {
                    const text = `"${longPressAyah.text}"\n— Holy Quran, Surah ${selectedSurah?.englishName || ''} (${longPressAyah.numberInSurah})`;
                    await navigator.clipboard.writeText(text);
                    haptics.success();
                    setLongPressAyah(null);
                  } catch (e) {}
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-share text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Copy with Verse Reference</span>
              </button>

              <button
                onClick={() => {
                  toggleBookmark(longPressAyah as AyahWithAudio);
                  setLongPressAyah(null);
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className={`fa-solid ${bookmarks.some(b => b.number === longPressAyah.number) ? 'fa-bookmark text-amber-500' : 'fa-bookmark-o text-stone-400'} w-5`}></i>
                <span>
                  {bookmarks.some(b => b.number === longPressAyah.number) ? 'Remove Bookmark' : 'Bookmark Verse'}
                </span>
              </button>

              <button
                onClick={() => {
                  toggleAudio(longPressAyah as AyahWithAudio);
                  setLongPressAyah(null);
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className={`fa-solid ${playingId === longPressAyah.number ? 'fa-pause text-amber-500' : 'fa-play text-emerald-600 dark:text-amber-400'} w-5`}></i>
                <span>
                  {playingId === longPressAyah.number ? 'Pause Audio Recitation' : 'Play Audio Recitation'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuranExplorer;
