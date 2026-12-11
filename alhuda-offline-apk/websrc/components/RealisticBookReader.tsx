import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { IslamicBook, BookChapter } from '../data/booksData';
import { haptics } from '../services/haptics';
import { getBookChapterInsight } from '../services/geminiService';

export interface RealisticBookReaderProps {
  book: IslamicBook;
  initialChapterIndex?: number;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  savedPageBookmark?: { chapterIndex: number; pageNumber: number; chapterTitle: string } | null;
  onSavePageBookmark?: (chapterIndex: number, pageNumber: number, chapterTitle: string) => void;
  onRemovePageBookmark?: () => void;
  speakArabic: (text: string) => void;
  copyToClipboard: (text: string, id: string) => void;
  copiedId: string | null;
  isDownloaded?: boolean;
  onToggleDownload?: () => void;
  isDownloading?: boolean;
  downloadProgress?: number;
}

export type PaperTheme = 'parchment' | 'ivory' | 'sepia' | 'midnight';
export type ViewMode = 'cover' | 'reader' | 'gallery';
export type ReaderFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type ReaderFontStyle = 'serif' | 'sans' | 'mono';
export type ReaderLineHeight = 'normal' | 'relaxed' | 'loose';
export type ArabicFontSize = 'normal' | 'large' | 'huge';

export const RealisticBookReader: React.FC<RealisticBookReaderProps> = ({
  book,
  initialChapterIndex = 0,
  onClose,
  isBookmarked,
  onToggleBookmark,
  savedPageBookmark,
  onSavePageBookmark,
  onRemovePageBookmark,
  speakArabic,
  copyToClipboard,
  copiedId,
  isDownloaded = false,
  onToggleDownload,
  isDownloading = false,
  downloadProgress = 0,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('cover');
  const [currentChapterIndex, setCurrentChapterIndex] = useState<number>(initialChapterIndex);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [showToc, setShowToc] = useState<boolean>(false);
  
  // Font and typography customization state with persistence
  const [fontSize, setFontSize] = useState<ReaderFontSize>(() => {
    try {
      const saved = localStorage.getItem('nur_reader_font_size');
      return (saved as ReaderFontSize) || 'md';
    } catch {
      return 'md';
    }
  });
  const [fontStyle, setFontStyle] = useState<ReaderFontStyle>(() => {
    try {
      const saved = localStorage.getItem('nur_reader_font_style');
      return (saved as ReaderFontStyle) || 'serif';
    } catch {
      return 'serif';
    }
  });
  const [lineHeight, setLineHeight] = useState<ReaderLineHeight>(() => {
    try {
      const saved = localStorage.getItem('nur_reader_line_height');
      return (saved as ReaderLineHeight) || 'relaxed';
    } catch {
      return 'relaxed';
    }
  });
  const [arabicFontSize, setArabicFontSize] = useState<ArabicFontSize>(() => {
    try {
      const saved = localStorage.getItem('nur_reader_arabic_size');
      return (saved as ArabicFontSize) || 'large';
    } catch {
      return 'large';
    }
  });
  const [showFontSettings, setShowFontSettings] = useState<boolean>(false);
  const [paperTheme, setPaperTheme] = useState<PaperTheme>(() => {
    try {
      const saved = localStorage.getItem('nur_reader_paper_theme');
      return (saved as PaperTheme) || 'parchment';
    } catch {
      return 'parchment';
    }
  });
  const [aiInsight, setAiInsight] = useState<{ [key: string]: string }>({});
  const [loadingAi, setLoadingAi] = useState<boolean>(false);

  const currentChapter: BookChapter = book.chapters[currentChapterIndex] || book.chapters[0];

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== 'reader') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        handlePageTurn(currentChapterIndex + 1, 'next');
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        handlePageTurn(currentChapterIndex - 1, 'prev');
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentChapterIndex, viewMode]);

  // Page turn handler with stable timeout
  const handlePageTurn = (newIndex: number, direction: 'next' | 'prev') => {
    if (newIndex < 0 || newIndex >= book.chapters.length || isFlipping) return;
    haptics.medium();
    setFlipDirection(direction);
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentChapterIndex(newIndex);
      setIsFlipping(false);
    }, 220);
  };

  const handleFetchAi = async () => {
    if (!currentChapter || aiInsight[currentChapter.id]) return;
    haptics.light();
    setLoadingAi(true);
    try {
      const result = await getBookChapterInsight(
        book.title,
        currentChapter.title,
        currentChapter.contentTranslation || currentChapter.summary
      );
      setAiInsight((prev) => ({ ...prev, [currentChapter.id]: result }));
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unable to generate insight right now.';
      setAiInsight((prev) => ({ ...prev, [currentChapter.id]: `Could not load scholarly insight: ${errMsg}` }));
    } finally {
      setLoadingAi(false);
    }
  };

  // Theme styling configurations
  const themeStyles = {
    parchment: {
      bg: 'bg-[#fbf7ee] text-stone-900 border-[#e5dcc5]',
      arabic: 'text-[#1c3a27]',
      accent: 'text-emerald-800',
      box: 'bg-[#f3ecd8]/80 border-[#e2d5b6]',
      spine: 'bg-[#2e1d0c]',
      label: 'Parchment',
    },
    ivory: {
      bg: 'bg-[#ffffff] text-stone-900 border-stone-200',
      arabic: 'text-stone-900',
      accent: 'text-emerald-700',
      box: 'bg-stone-50 border-stone-200',
      spine: 'bg-stone-900',
      label: 'Ivory',
    },
    sepia: {
      bg: 'bg-[#f4ecd8] text-[#3e2c1c] border-[#d8c8a8]',
      arabic: 'text-[#2c1d0f]',
      accent: 'text-[#8b5a2b]',
      box: 'bg-[#eae0c8] border-[#d0c09e]',
      spine: 'bg-[#3d2314]',
      label: 'Sepia',
    },
    midnight: {
      bg: 'bg-[#181a1b] text-stone-200 border-stone-800',
      arabic: 'text-amber-300',
      accent: 'text-amber-400',
      box: 'bg-stone-900/90 border-stone-800',
      spine: 'bg-stone-950',
      label: 'Midnight',
    },
  };

  const currentTheme = themeStyles[paperTheme];

  const updateFontSize = (size: ReaderFontSize) => {
    setFontSize(size);
    try { localStorage.setItem('nur_reader_font_size', size); } catch {}
    haptics.selection();
  };

  const updateFontStyle = (style: ReaderFontStyle) => {
    setFontStyle(style);
    try { localStorage.setItem('nur_reader_font_style', style); } catch {}
    haptics.selection();
  };

  const updateLineHeight = (lh: ReaderLineHeight) => {
    setLineHeight(lh);
    try { localStorage.setItem('nur_reader_line_height', lh); } catch {}
    haptics.selection();
  };

  const updateArabicFontSize = (asize: ArabicFontSize) => {
    setArabicFontSize(asize);
    try { localStorage.setItem('nur_reader_arabic_size', asize); } catch {}
    haptics.selection();
  };

  const updatePaperTheme = (theme: PaperTheme) => {
    setPaperTheme(theme);
    try { localStorage.setItem('nur_reader_paper_theme', theme); } catch {}
    haptics.selection();
  };

  const currentPageNumber = currentChapterIndex * 2 + 1;
  const isCurrentPageBookmarked = savedPageBookmark?.chapterIndex === currentChapterIndex;

  const handleTogglePageBookmark = () => {
    haptics.medium();
    if (isCurrentPageBookmarked) {
      onRemovePageBookmark?.();
    } else {
      onSavePageBookmark?.(currentChapterIndex, currentPageNumber, currentChapter.title);
    }
  };

  const fontSizeClasses: Record<ReaderFontSize, string> = {
    sm: 'text-xs md:text-sm',
    md: 'text-sm md:text-base',
    lg: 'text-base md:text-lg',
    xl: 'text-lg md:text-xl',
  };

  const fontStyleClasses: Record<ReaderFontStyle, string> = {
    serif: 'font-serif',
    sans: 'font-sans',
    mono: 'font-mono tracking-tight',
  };

  const lineHeightClasses: Record<ReaderLineHeight, string> = {
    normal: 'leading-normal',
    relaxed: 'leading-relaxed',
    loose: 'leading-loose',
  };

  const arabicSizeClasses: Record<ArabicFontSize, string> = {
    normal: 'text-lg sm:text-xl md:text-2xl',
    large: 'text-xl sm:text-2xl md:text-3xl',
    huge: 'text-2xl sm:text-3xl md:text-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn select-none overflow-hidden">
      <div className="max-w-5xl w-full h-[92vh] max-h-[850px] flex flex-col space-y-2.5 my-auto">
        
        {/* TOP FLOATING CONTROL TOOLBAR */}
        <div className="flex items-center justify-between gap-2 bg-stone-900/95 text-white px-3.5 py-2.5 rounded-2xl border border-white/10 shadow-xl shrink-0">
          {/* Header & Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white flex items-center justify-center text-xs transition-colors shrink-0"
              title="Close Book"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-extrabold truncate">{book.title}</h3>
              <p className="text-[11px] text-amber-300/80 font-medium truncate">
                {book.author}
              </p>
            </div>
          </div>

          {/* Mode switchers & actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-white/10 p-0.5 rounded-xl border border-white/10">
              <button
                onClick={() => {
                  haptics.selection();
                  setViewMode('cover');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                  viewMode === 'cover' ? 'bg-amber-500 text-stone-950 shadow-xs' : 'text-stone-300 hover:text-white'
                }`}
              >
                <i className="fa-solid fa-book-cover text-xs"></i>
                <span className="hidden sm:inline">Cover Page</span>
              </button>
              <button
                onClick={() => {
                  haptics.selection();
                  setViewMode('reader');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                  viewMode === 'reader' ? 'bg-amber-500 text-stone-950 shadow-xs' : 'text-stone-300 hover:text-white'
                }`}
              >
                <i className="fa-solid fa-book-open text-xs"></i>
                <span className="hidden sm:inline">Read Pages</span>
              </button>
              {book.coverImage && (
                <button
                  onClick={() => {
                    haptics.selection();
                    setViewMode('gallery');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                    viewMode === 'gallery' ? 'bg-amber-500 text-stone-950 shadow-xs' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <i className="fa-solid fa-image text-xs"></i>
                  <span className="hidden sm:inline">Artwork</span>
                </button>
              )}
            </div>

            {/* Table of Contents Button (Reader Mode) */}
            {viewMode === 'reader' && (
              <button
                onClick={() => {
                  haptics.selection();
                  setShowToc(!showToc);
                  setShowFontSettings(false);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  showToc ? 'bg-amber-500 text-stone-950' : 'bg-white/10 hover:bg-white/20 text-stone-200'
                }`}
                title="Index / TOC"
              >
                <i className="fa-solid fa-list-ul"></i>
                <span className="hidden md:inline">Index</span>
              </button>
            )}

            {/* Font & Style Customizer Button (Reader Mode) */}
            {viewMode === 'reader' && (
              <button
                onClick={() => {
                  haptics.selection();
                  setShowFontSettings(!showFontSettings);
                  setShowToc(false);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  showFontSettings ? 'bg-amber-500 text-stone-950 shadow-xs' : 'bg-white/10 hover:bg-white/20 text-stone-200'
                }`}
                title="Font Size & Typography Style Customizer"
              >
                <i className="fa-solid fa-font text-amber-400"></i>
                <span className="hidden sm:inline font-bold">Aa Style</span>
              </button>
            )}

            {/* Page Bookmark Button (Reader Mode) */}
            {viewMode === 'reader' && onSavePageBookmark && (
              <button
                onClick={handleTogglePageBookmark}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isCurrentPageBookmarked
                    ? 'bg-amber-500 text-stone-950 shadow-md ring-2 ring-amber-300/40'
                    : 'bg-white/10 hover:bg-white/20 text-stone-200'
                }`}
                title={
                  isCurrentPageBookmarked
                    ? `Page ${currentPageNumber} bookmarked (click to remove)`
                    : `Bookmark current page (Page ${currentPageNumber})`
                }
              >
                <i className={`fa-solid ${isCurrentPageBookmarked ? 'fa-bookmark text-stone-950' : 'fa-bookmark text-amber-400'}`}></i>
                <span className="hidden xs:inline">
                  {isCurrentPageBookmarked ? `Pg ${currentPageNumber} Saved` : `Bookmark Pg ${currentPageNumber}`}
                </span>
              </button>
            )}

            {/* Offline Download Toggle */}
            {onToggleDownload && (
              <button
                onClick={onToggleDownload}
                disabled={isDownloading}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isDownloaded
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : isDownloading
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-white/10 hover:bg-white/20 text-stone-200'
                }`}
                title={isDownloaded ? 'Downloaded for Offline Reading' : 'Download Book for Offline Access'}
              >
                {isDownloading ? (
                  <>
                    <i className="fa-solid fa-arrows-rotate fa-spin text-amber-300"></i>
                    <span className="hidden xs:inline">{downloadProgress || 0}%</span>
                  </>
                ) : isDownloaded ? (
                  <>
                    <i className="fa-solid fa-circle-check text-emerald-400"></i>
                    <span className="hidden xs:inline">Offline</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-cloud-arrow-down text-stone-300"></i>
                    <span className="hidden xs:inline">Download</span>
                  </>
                )}
              </button>
            )}

            {/* Bookmark Toggle (Full Book) */}
            <button
              onClick={onToggleBookmark}
              className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs transition-colors ${
                isBookmarked ? 'bg-amber-500 text-stone-950 shadow-xs' : 'bg-white/10 text-stone-300 hover:text-white'
              }`}
              title="Bookmark Entire Book in Library"
            >
              <i className="fa-solid fa-book-bookmark"></i>
            </button>
          </div>
        </div>

        {/* MAIN READER CONTAINER / BOOK VESSEL */}
        <div className="relative flex-1 rounded-3xl border-4 border-[#2e1d0c] dark:border-stone-900 bg-[#2e1d0c] shadow-2xl overflow-hidden flex flex-col">
          
          {/* Interactive Silk Ribbon Bookmark Overlay (Clickable to bookmark current page) */}
          <button
            onClick={handleTogglePageBookmark}
            className="absolute top-0 left-1/2 -translate-x-1/2 z-30 w-4 sm:w-5 h-28 bg-gradient-to-b from-red-700 via-red-600 to-red-800 shadow-md rounded-b-md border-x border-red-900 flex items-end justify-center pb-1 transition-transform hover:scale-110 active:scale-95 cursor-pointer group"
            title={
              isCurrentPageBookmarked
                ? `Silk Ribbon: Page ${currentPageNumber} bookmarked (click to remove)`
                : `Silk Ribbon: Click to bookmark Page ${currentPageNumber}`
            }
          >
            <div className="w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-[#2e1d0c]"></div>
            {isCurrentPageBookmarked && (
              <span className="absolute top-3 w-2 h-2 rounded-full bg-amber-300 animate-ping"></span>
            )}
          </button>

          {/* FONT & STYLE CUSTOMIZER MODAL OVERLAY */}
          <AnimatePresence>
            {showFontSettings && viewMode === 'reader' && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className="absolute right-2 top-2 z-40 w-80 sm:w-96 bg-stone-950/95 text-stone-100 rounded-3xl border border-amber-500/30 p-5 shadow-2xl backdrop-blur-xl flex flex-col space-y-4 max-h-[85vh] overflow-y-auto custom-scrollbar"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <i className="fa-solid fa-sliders text-amber-400 text-sm"></i>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                      Reader Typography & Style
                    </h4>
                  </div>
                  <button
                    onClick={() => setShowFontSettings(false)}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-stone-400 text-xs flex items-center justify-center transition-colors"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>

                {/* Font Size Selector */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    Text Size
                  </label>
                  <div className="grid grid-cols-4 gap-1.5 p-1 bg-white/5 rounded-2xl border border-white/10">
                    {(['sm', 'md', 'lg', 'xl'] as ReaderFontSize[]).map((sz) => {
                      const labels = { sm: 'Small', md: 'Medium', lg: 'Large', xl: 'X-Large' };
                      const isSel = fontSize === sz;
                      return (
                        <button
                          key={sz}
                          onClick={() => updateFontSize(sz)}
                          className={`py-2 px-1 rounded-xl text-xs font-extrabold transition-all ${
                            isSel ? 'bg-amber-500 text-stone-950 shadow-sm' : 'text-stone-300 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {labels[sz]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font Family / Style */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    Typeface / Font Style
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'serif' as ReaderFontStyle, name: 'Classical Serif', fontCls: 'font-serif' },
                      { id: 'sans' as ReaderFontStyle, name: 'Clean Sans', fontCls: 'font-sans' },
                      { id: 'mono' as ReaderFontStyle, name: 'Academic Mono', fontCls: 'font-mono' },
                    ].map((item) => {
                      const isSel = fontStyle === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => updateFontStyle(item.id)}
                          className={`p-2.5 rounded-2xl border text-center transition-all ${
                            isSel
                              ? 'border-amber-400 bg-amber-500/20 text-amber-300 font-extrabold shadow-sm'
                              : 'border-white/10 bg-white/5 text-stone-300 hover:border-white/20'
                          }`}
                        >
                          <div className={`text-base ${item.fontCls} font-bold`}>Aa</div>
                          <div className="text-[10px] mt-1 truncate">{item.name}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Line Spacing */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    Line Spacing
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-white/5 rounded-2xl border border-white/10">
                    {(['normal', 'relaxed', 'loose'] as ReaderLineHeight[]).map((lh) => {
                      const labels = { normal: 'Compact', relaxed: 'Relaxed', loose: 'Spacious' };
                      const isSel = lineHeight === lh;
                      return (
                        <button
                          key={lh}
                          onClick={() => updateLineHeight(lh)}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${
                            isSel ? 'bg-amber-500 text-stone-950 shadow-sm' : 'text-stone-300 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {labels[lh]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Arabic Calligraphy Font Size */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Arabic Script Size</span>
                    <span className="font-quran text-amber-400 text-sm" dir="rtl">النص القرآني</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-white/5 rounded-2xl border border-white/10">
                    {(['normal', 'large', 'huge'] as ArabicFontSize[]).map((asize) => {
                      const labels = { normal: 'Regular', large: 'Large', huge: 'Majestic' };
                      const isSel = arabicFontSize === asize;
                      return (
                        <button
                          key={asize}
                          onClick={() => updateArabicFontSize(asize)}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${
                            isSel ? 'bg-amber-500 text-stone-950 shadow-sm' : 'text-stone-300 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {labels[asize]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Paper Theme */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    Manuscript Paper Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['parchment', 'ivory', 'sepia', 'midnight'] as PaperTheme[]).map((thm) => {
                      const isSel = paperTheme === thm;
                      const labels = {
                        parchment: { name: 'Parchment', color: 'bg-[#fbf7ee] text-stone-900 border-[#e5dcc5]' },
                        ivory: { name: 'Pure Ivory', color: 'bg-[#ffffff] text-stone-900 border-stone-200' },
                        sepia: { name: 'Warm Sepia', color: 'bg-[#f4ecd8] text-[#3e2c1c] border-[#d8c8a8]' },
                        midnight: { name: 'Midnight Dark', color: 'bg-[#181a1b] text-amber-300 border-stone-800' },
                      };
                      return (
                        <button
                          key={thm}
                          onClick={() => updatePaperTheme(thm)}
                          className={`p-2.5 rounded-2xl border flex items-center gap-2.5 transition-all ${
                            isSel ? 'ring-2 ring-amber-400 border-amber-400' : 'border-white/10'
                          } bg-white/5`}
                        >
                          <div className={`w-6 h-6 rounded-lg border ${labels[thm].color} flex items-center justify-center text-[10px] font-bold shrink-0`}>
                            📖
                          </div>
                          <span className="text-xs font-bold text-stone-200">{labels[thm].name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                  <button
                    onClick={() => {
                      updateFontSize('md');
                      updateFontStyle('serif');
                      updateLineHeight('relaxed');
                      updateArabicFontSize('large');
                      updatePaperTheme('parchment');
                    }}
                    className="text-[11px] text-stone-400 hover:text-white font-medium"
                  >
                    Reset Defaults
                  </button>
                  <button
                    onClick={() => setShowFontSettings(false)}
                    className="px-4 py-1.5 rounded-xl bg-amber-500 text-stone-950 text-xs font-bold hover:bg-amber-400 transition-colors"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* TABLE OF CONTENTS DRAWER OVERLAY */}
          <AnimatePresence>
            {showToc && viewMode === 'reader' && (
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="absolute left-2 top-2 bottom-2 z-40 w-72 sm:w-80 bg-stone-950/95 text-stone-100 rounded-2xl border border-amber-500/30 p-4 shadow-2xl backdrop-blur-xl flex flex-col space-y-3"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                    <i className="fa-solid fa-book-bookmark"></i>
                    Table of Contents
                  </span>
                  <button
                    onClick={() => setShowToc(false)}
                    className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-stone-400 text-xs flex items-center justify-center"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {book.chapters.map((ch, idx) => {
                    const isCurrent = idx === currentChapterIndex;
                    return (
                      <button
                        key={ch.id}
                        onClick={() => {
                          handlePageTurn(idx, idx > currentChapterIndex ? 'next' : 'prev');
                          setShowToc(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex items-start gap-2.5 ${
                          isCurrent
                            ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                            : 'bg-white/5 hover:bg-white/10 text-stone-300 border border-white/5'
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                          isCurrent ? 'bg-stone-950 text-amber-400' : 'bg-white/10 text-stone-400'
                        }`}>
                          {ch.chapterNumber}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{ch.title}</p>
                          {ch.arabicTitle && (
                            <p className="font-quran text-[11px] text-right truncate opacity-80" dir="rtl">
                              {ch.arabicTitle}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* VIEW MODE 1: COVER PAGE / ILLUMINATED MANUSCRIPT */}
          {viewMode === 'cover' && (
            <div className={`w-full h-full p-6 md:p-10 flex flex-col justify-between overflow-y-auto ${currentTheme.bg} transition-colors duration-300`}>
              <div className="max-w-3xl mx-auto w-full my-auto space-y-6 text-center">
                
                {/* Book Cover Image / Artwork Frame */}
                <div className="relative inline-block mx-auto group">
                  <div className="w-48 sm:w-60 md:w-64 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-500/40 relative bg-stone-900 flex items-center justify-center mx-auto">
                    {book.coverImage ? (
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${book.coverGradient} p-6 flex flex-col justify-between text-white text-left`}>
                        <i className={`fa-solid ${book.icon} text-3xl text-amber-300`}></i>
                        <div>
                          <p className="font-arabic text-xl text-amber-200" dir="rtl">{book.arabicTitle}</p>
                          <h3 className="font-bold text-sm mt-1">{book.title}</h3>
                        </div>
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 flex flex-col justify-end p-4 text-white text-left">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 font-extrabold text-[10px] uppercase tracking-wider self-start mb-1">
                        {book.category}
                      </span>
                      <p className="font-bold text-xs truncate">{book.title}</p>
                      <p className="text-[10px] text-amber-200/80 truncate">{book.author}</p>
                    </div>
                  </div>

                  {/* Artwork enlarge button */}
                  {book.coverImage && (
                    <button
                      onClick={() => setViewMode('gallery')}
                      className="absolute -bottom-2 -right-2 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-extrabold shadow-lg flex items-center gap-1.5 transition-all"
                    >
                      <i className="fa-solid fa-expand"></i>
                      <span>Inspect Artwork</span>
                    </button>
                  )}
                </div>

                {/* Title & Metadata */}
                <div className="space-y-3 max-w-xl mx-auto">
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-extrabold uppercase tracking-widest border border-amber-500/20">
                    {book.rating}
                  </span>
                  
                  <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-stone-900 dark:text-stone-100 leading-tight">
                    {book.title}
                  </h1>

                  <p className="font-quran text-2xl text-emerald-800 dark:text-amber-300 font-bold" dir="rtl">
                    {book.arabicTitle}
                  </p>

                  <p className="text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-400">
                    Authored by {book.author} <span className="opacity-75">({book.authorYear})</span>
                  </p>

                  <p className="text-xs sm:text-sm font-serif leading-relaxed text-stone-700 dark:text-stone-300 pt-2 border-t border-stone-300/40 dark:border-stone-800">
                    {book.description}
                  </p>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                  <button
                    onClick={() => {
                      haptics.medium();
                      setViewMode('reader');
                    }}
                    className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm shadow-xl hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-2.5"
                  >
                    <i className="fa-solid fa-book-open text-amber-300"></i>
                    <span>Start Reading ({book.chapters.length} Ch.)</span>
                  </button>

                  {onToggleDownload && (
                    <button
                      onClick={onToggleDownload}
                      disabled={isDownloading}
                      className={`w-full sm:w-auto px-5 py-3.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                        isDownloaded
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40 shadow-sm'
                          : isDownloading
                          ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/30'
                          : 'bg-stone-200/50 dark:bg-stone-800/50 border-stone-300 dark:border-stone-700 hover:bg-stone-300'
                      }`}
                    >
                      {isDownloading ? (
                        <>
                          <i className="fa-solid fa-arrows-rotate fa-spin text-amber-500"></i>
                          <span>Saving {downloadProgress || 0}%</span>
                        </>
                      ) : isDownloaded ? (
                        <>
                          <i className="fa-solid fa-circle-check text-emerald-600 dark:text-emerald-400"></i>
                          <span>Offline Ready</span>
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-cloud-arrow-down text-emerald-600 dark:text-emerald-400"></i>
                          <span>Download Offline</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    onClick={onToggleBookmark}
                    className={`w-full sm:w-auto px-5 py-3.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      isBookmarked
                        ? 'bg-amber-500 text-stone-950 border-amber-500 shadow-md'
                        : 'bg-stone-200/50 dark:bg-stone-800/50 border-stone-300 dark:border-stone-700 hover:bg-stone-300'
                    }`}
                  >
                    <i className="fa-solid fa-bookmark"></i>
                    <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* VIEW MODE 2: HIGH-RES ARTWORK GALLERY VIEW */}
          {viewMode === 'gallery' && (
            <div className="w-full h-full p-6 bg-stone-950 text-white flex flex-col justify-between items-center relative overflow-y-auto">
              <div className="flex items-center justify-between w-full max-w-2xl border-b border-white/10 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-amber-400">Illuminated Cover Artwork</h4>
                  <p className="text-xs text-stone-400">{book.title}</p>
                </div>
                <button
                  onClick={() => setViewMode('cover')}
                  className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold hover:bg-white/20 transition-all"
                >
                  Back to Cover
                </button>
              </div>

              <div className="my-auto py-6 flex flex-col items-center max-w-lg w-full space-y-4">
                {book.coverImage ? (
                  <div className="rounded-2xl overflow-hidden border-2 border-amber-500/40 shadow-2xl max-h-[60vh] relative bg-stone-900">
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="p-12 text-stone-400 text-center">
                    No custom artwork available for this edition.
                  </div>
                )}
                
                <p className="text-xs text-stone-400 font-serif text-center italic max-w-md">
                  Classical gold-leaf arabesque manuscript artwork inspired by historical Islamic calligraphy and traditional leather book bindings.
                </p>
              </div>

              <button
                onClick={() => setViewMode('reader')}
                className="px-6 py-2.5 rounded-xl bg-amber-500 text-stone-950 text-xs font-extrabold hover:bg-amber-400 transition-all flex items-center gap-2"
              >
                <i className="fa-solid fa-book-open"></i>
                <span>Proceed to Read Book</span>
              </button>
            </div>
          )}

          {/* VIEW MODE 3: REALISTIC PAGE READER (DUAL PAGE SPREAD ON DESKTOP, SINGLE ON MOBILE) */}
          {viewMode === 'reader' && (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
              
              {/* PAGE LEFT (OR MAIN MOBILE PAGE) */}
              <div className={`w-full md:w-1/2 h-full p-5 sm:p-7 md:p-8 flex flex-col justify-between overflow-y-auto border-r border-stone-300/40 dark:border-stone-800/80 ${currentTheme.bg} transition-colors duration-300`}>
                
                {/* Top Filigree Frame */}
                <div className="flex items-center justify-between text-xs opacity-60 font-serif border-b border-stone-300/60 dark:border-stone-700/60 pb-2">
                  <span className="uppercase tracking-widest font-extrabold text-[10px] text-stone-500 truncate max-w-[180px]">
                    {book.title}
                  </span>
                  <span className="font-bold shrink-0">Chapter {currentChapter.chapterNumber}</span>
                </div>

                {/* Chapter Body */}
                <div className="my-auto space-y-4 py-4">
                  <div className="text-center space-y-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-800 dark:text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                      {book.category}
                    </span>
                    <h2 className="text-base sm:text-lg md:text-xl font-extrabold font-serif text-stone-900 dark:text-stone-100">
                      {currentChapter.title}
                    </h2>
                  </div>

                  {/* Arabic Calligraphy Box */}
                  {currentChapter.contentArabic && (
                    <div className={`p-4 sm:p-5 rounded-2xl border text-right space-y-2.5 ${currentTheme.box} shadow-xs`}>
                      <div className="flex items-center justify-between border-b border-stone-300/40 dark:border-stone-700/40 pb-2">
                        <button
                          onClick={() => speakArabic(currentChapter.contentArabic!)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold shadow-xs flex items-center gap-1.5 active:scale-95 transition-all"
                        >
                          <i className="fa-solid fa-volume-high text-xs"></i>
                          <span>Recite</span>
                        </button>
                        <p className="font-quran text-xs text-emerald-800 dark:text-amber-400 font-bold" dir="rtl">
                          {currentChapter.arabicTitle || 'النص العربي'}
                        </p>
                      </div>

                      <p className={`font-quran ${arabicSizeClasses[arabicFontSize]} leading-loose font-bold ${currentTheme.arabic}`} dir="rtl">
                        {currentChapter.contentArabic}
                      </p>
                    </div>
                  )}

                  {/* Chapter Context Summary */}
                  <div className={`p-3 rounded-xl bg-stone-500/5 border border-stone-300/40 dark:border-stone-700/40 text-xs ${fontStyleClasses[fontStyle]} leading-relaxed opacity-90`}>
                    <span className="font-bold block mb-0.5 text-emerald-800 dark:text-amber-300">
                      📖 Chapter Context:
                    </span>
                    {currentChapter.summary}
                  </div>

                  {/* On Mobile Only: Translation, Lessons & AI commentary inside scrollable single page view */}
                  <div className="block md:hidden space-y-3 pt-3 border-t border-stone-300/40 dark:border-stone-800">
                    <div className="space-y-1">
                      <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500 font-serif">
                        English Translation
                      </h4>
                      <p className={`${fontStyleClasses[fontStyle]} ${fontSizeClasses[fontSize]} ${lineHeightClasses[lineHeight]} text-stone-800 dark:text-stone-200`}>
                        "{currentChapter.contentTranslation}"
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
                      <span className="font-extrabold text-emerald-800 dark:text-amber-300 flex items-center gap-1.5">
                        <i className="fa-solid fa-lightbulb text-amber-400"></i>
                        Core Spiritual Lesson:
                      </span>
                      <p className={`${fontStyleClasses[fontStyle]} ${fontSizeClasses[fontSize]} ${lineHeightClasses[lineHeight]} text-stone-800 dark:text-stone-200`}>
                        {currentChapter.keyTakeaway}
                      </p>
                    </div>

                    {/* AI Insight Button for Mobile */}
                    <div className="space-y-2 pt-1">
                      <button
                        onClick={handleFetchAi}
                        disabled={loadingAi}
                        className="w-full py-2.5 px-3 rounded-xl bg-stone-900 dark:bg-stone-800 hover:bg-stone-800 text-amber-300 font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-60 border border-amber-500/20"
                      >
                        {loadingAi ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin"></i>
                            <span>Consulting Classical Commentary...</span>
                          </>
                        ) : (
                          <>
                            <i className="fa-solid fa-wand-magic-sparkles"></i>
                            <span>Ask Nur AI for Deeper Scholarly Insight</span>
                          </>
                        )}
                      </button>

                      {aiInsight[currentChapter.id] && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3.5 rounded-2xl bg-stone-900 text-stone-100 border border-amber-500/30 text-xs leading-relaxed space-y-2 shadow-lg"
                        >
                          <div className="flex items-center justify-between border-b border-white/10 pb-1.5 text-amber-300 font-bold">
                            <span className="flex items-center gap-1.5">
                              <i className="fa-solid fa-kaaba text-xs"></i>
                              Scholarly Commentary
                            </span>
                            <button
                              onClick={() => copyToClipboard(aiInsight[currentChapter.id], `ai-${currentChapter.id}`)}
                              className="text-[10px] text-stone-400 hover:text-white"
                            >
                              <i className={`fa-solid ${copiedId === `ai-${currentChapter.id}` ? 'fa-check text-emerald-400' : 'fa-copy'}`}></i>
                            </button>
                          </div>
                          <div className="whitespace-pre-line text-stone-200 font-serif">
                            {aiInsight[currentChapter.id]}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Left Page Footer */}
                <div className="flex items-center justify-between text-[11px] font-serif opacity-70 border-t border-stone-300/60 dark:border-stone-700/60 pt-2 shrink-0">
                  <button
                    onClick={() => copyToClipboard(`${book.title} - Chapter ${currentChapter.chapterNumber}: ${currentChapter.title}\n\n${currentChapter.contentArabic || ''}\n\n${currentChapter.contentTranslation}`, currentChapter.id)}
                    className="hover:text-emerald-700 flex items-center gap-1 md:hidden"
                  >
                    <i className={`fa-solid ${copiedId === currentChapter.id ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
                    <span>{copiedId === currentChapter.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <span>Page {currentChapterIndex * 2 + 1}</span>
                  <span className="font-arabic">{book.arabicTitle}</span>
                </div>
              </div>

              {/* Spine shadow line */}
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 z-20 w-6 bg-gradient-to-r from-black/25 via-black/10 to-black/25 pointer-events-none"></div>

              {/* PAGE RIGHT (DESKTOP SPREAD) */}
              <div className={`hidden md:flex w-1/2 h-full p-6 md:p-8 flex-col justify-between overflow-y-auto ${currentTheme.bg} transition-colors duration-300`}>
                
                {/* Top Filigree Frame */}
                <div className="flex items-center justify-between text-xs opacity-60 font-serif border-b border-stone-300/60 dark:border-stone-700/60 pb-2">
                  <span className="font-bold">{book.author}</span>
                  <span className="uppercase tracking-widest font-extrabold text-[10px] text-stone-500">
                    Reflections & Excerpt
                  </span>
                </div>

                {/* Right Page Content */}
                <div className="my-auto space-y-4 py-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 font-serif">
                      English Translation & Meaning
                    </h4>
                    <p className={`${fontStyleClasses[fontStyle]} ${fontSizeClasses[fontSize]} ${lineHeightClasses[lineHeight]} text-stone-800 dark:text-stone-200`}>
                      "{currentChapter.contentTranslation}"
                    </p>
                  </div>

                  {/* Core Lesson Box */}
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
                    <span className="font-extrabold text-emerald-800 dark:text-amber-300 flex items-center gap-1.5">
                      <i className="fa-solid fa-lightbulb text-amber-400"></i>
                      Practical Spiritual Lesson:
                    </span>
                    <p className={`${fontStyleClasses[fontStyle]} ${fontSizeClasses[fontSize]} ${lineHeightClasses[lineHeight]} text-stone-800 dark:text-stone-200`}>
                      {currentChapter.keyTakeaway}
                    </p>
                  </div>

                  {/* AI Scholarly Commentary */}
                  <div className="space-y-2 pt-2">
                    <button
                      onClick={handleFetchAi}
                      disabled={loadingAi}
                      className="w-full py-2.5 px-3 rounded-xl bg-stone-900 dark:bg-stone-800 hover:bg-stone-800 text-amber-300 font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-60 border border-amber-500/20"
                    >
                      {loadingAi ? (
                        <>
                          <i className="fa-solid fa-spinner fa-spin"></i>
                          <span>Consulting Classical Commentary...</span>
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-wand-magic-sparkles"></i>
                          <span>Ask Nur AI for Deeper Scholarly Insight</span>
                        </>
                      )}
                    </button>

                    {aiInsight[currentChapter.id] && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-2xl bg-stone-900 text-stone-100 border border-amber-500/30 text-xs leading-relaxed space-y-2 shadow-lg"
                      >
                        <div className="flex items-center justify-between border-b border-white/10 pb-1.5 text-amber-300 font-bold">
                          <span className="flex items-center gap-1.5">
                            <i className="fa-solid fa-kaaba text-xs"></i>
                            Scholarly Commentary
                          </span>
                          <button
                            onClick={() => copyToClipboard(aiInsight[currentChapter.id], `ai-${currentChapter.id}`)}
                            className="text-[10px] text-stone-400 hover:text-white"
                          >
                            <i className={`fa-solid ${copiedId === `ai-${currentChapter.id}` ? 'fa-check text-emerald-400' : 'fa-copy'}`}></i>
                          </button>
                        </div>
                        <div className="whitespace-pre-line text-stone-200 font-serif">
                          {aiInsight[currentChapter.id]}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Right Page Footer */}
                <div className="flex items-center justify-between text-[11px] font-serif opacity-70 border-t border-stone-300/60 dark:border-stone-700/60 pt-2">
                  <button
                    onClick={() => copyToClipboard(`${book.title} - Chapter ${currentChapter.chapterNumber}: ${currentChapter.title}\n\n${currentChapter.contentArabic || ''}\n\n${currentChapter.contentTranslation}`, currentChapter.id)}
                    className="hover:text-emerald-700 flex items-center gap-1"
                  >
                    <i className={`fa-solid ${copiedId === currentChapter.id ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
                    <span>{copiedId === currentChapter.id ? 'Copied' : 'Copy Chapter'}</span>
                  </button>
                  <span>Page {currentChapterIndex * 2 + 2}</span>
                </div>
              </div>

              {/* SMOOTH PAGE FLIP ANIMATION OVERLAY */}
              <AnimatePresence mode="wait">
                {isFlipping && (
                  <motion.div
                    key={`flip-layer-${currentChapterIndex}-${flipDirection}`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 0.95, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 z-30 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center pointer-events-none"
                  >
                    <div className="px-4 py-2 rounded-2xl bg-amber-500 text-stone-950 text-xs font-serif font-extrabold shadow-2xl flex items-center gap-2">
                      <i className="fa-solid fa-book-open animate-bounce"></i>
                      <span>Turning Page...</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          )}

        </div>

        {/* BOTTOM NAVIGATION FOOTER (IN READER MODE) */}
        {viewMode === 'reader' && (
          <div className="flex items-center justify-between bg-stone-900/95 text-white px-4 py-2.5 rounded-2xl border border-white/10 shadow-xl shrink-0">
            <button
              onClick={() => handlePageTurn(currentChapterIndex - 1, 'prev')}
              disabled={currentChapterIndex === 0 || isFlipping}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95"
            >
              <i className="fa-solid fa-chevron-left"></i>
              <span className="hidden sm:inline">Previous</span>
            </button>

            {/* Chapter Progress Tracker */}
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-stone-300">
                Chapter <span className="text-amber-400 font-mono text-sm">{currentChapterIndex + 1}</span> / {book.chapters.length}
              </span>
              <div className="w-16 sm:w-28 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${((currentChapterIndex + 1) / book.chapters.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <button
              onClick={() => handlePageTurn(currentChapterIndex + 1, 'next')}
              disabled={currentChapterIndex === book.chapters.length - 1 || isFlipping}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-xs flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-30 shadow-md shadow-amber-500/20"
            >
              <span className="hidden sm:inline">Next</span>
              <i className="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
