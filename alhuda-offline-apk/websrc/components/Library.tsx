import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { haptics } from '../services/haptics';
import { ISLAMIC_BOOKS_DATA, IslamicBook, BookChapter } from '../data/booksData';
import { getBookChapterInsight } from '../services/geminiService';
import { RealisticBookReader } from './RealisticBookReader';

export interface DuaItem {
  id: string;
  category: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
  virtue?: string;
}

export interface AsmaName {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: string;
  explanation: string;
}

export interface HadithBookItem {
  id: string;
  topic: string;
  title: string;
  narrator: string;
  arabic: string;
  translation: string;
  source: string;
  grade: string;
  lesson: string;
}

// ------------------- DATASETS -------------------

const DUAS_DATA: DuaItem[] = [
  {
    id: 'dua-1',
    category: 'Morning & Evening',
    title: 'Sayyidul Istighfar (Master Supplication for Forgiveness)',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ',
    transliteration: 'Allahumma anta Rabbi la ilaha illa anta, khalaqtani wa ana ‘abduka, wa ana ‘ala ‘ahdika wa wa‘dika mastata‘tu, a‘udhu bika min sharri ma sana‘tu, abu’u laka bini‘matika ‘alayya, wa abu’u bidhanbi faghfir li fa-innahu la yaghfirudh-dhunuba illa anta.',
    translation: 'O Allah, You are my Lord; there is no deity worthy of worship except You. You created me and I am Your servant, and I am faithful to my covenant and my promise to You as much as I can. I seek refuge in You from the evil of what I have done. I acknowledge before You Your favor upon me, and I acknowledge my sin, so forgive me, for indeed none forgives sins except You.',
    reference: 'Sahih al-Bukhari 6306',
    virtue: 'Whoever recites this with firm belief in the morning/evening and dies that day/night will be among the people of Paradise.'
  },
  {
    id: 'dua-2',
    category: 'Morning & Evening',
    title: 'Dua for Divine Protection (3 Times)',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahil-ladhi la yadurru ma\'as-mihi shai\'un fil-ardi wa la fis-sama\'i wa Huwas-Sami\'ul-\'Alim.',
    translation: 'In the name of Allah, with Whose name nothing can cause harm on earth or in the heavens, and He is the All-Hearing, the All-Knowing.',
    reference: 'Sunan Abu Dawud 5088',
    virtue: 'Whoever recites this three times every morning and evening will not be harmed by anything.'
  },
  {
    id: 'dua-3',
    category: 'Distress & Anxiety',
    title: 'Dua of Prophet Yunus (In Distress)',
    arabic: 'لاَ إِلَهَ إِلاَّ أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    transliteration: 'La ilaha illa anta subhanaka inni kuntu minadh-dhalimin.',
    translation: 'There is no deity worthy of worship except You; exalted are You! Indeed, I have been of the wrongdoers.',
    reference: 'Surah Al-Anbiya (21:87) / Sunan At-Tirmidhi 3505',
    virtue: 'No Muslim supplicates with this prayer for anything except that Allah grants their prayer.'
  },
  {
    id: 'dua-4',
    category: 'Daily Life',
    title: 'Dua when Leaving the Home',
    arabic: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ',
    transliteration: 'Bismillahi tawakkaltu \'alallah, la hawla wa la quwwata illa billah.',
    translation: 'In the name of Allah, I place my trust in Allah; there is no power nor strength except through Allah.',
    reference: 'Sunan At-Tirmidhi 3426',
    virtue: 'It will be said to him: You are guided, defended, and protected, and the devils move away from him.'
  },
  {
    id: 'dua-5',
    category: 'Daily Life',
    title: 'Dua upon Waking Up',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration: 'Alhamdu lillahil-ladhi ahyana ba\'da ma amatana wa ilaihin-nushur.',
    translation: 'All praise is due to Allah Who gave us life after giving us death (sleep), and unto Him is the resurrection.',
    reference: 'Sahih al-Bukhari 6312',
  },
  {
    id: 'dua-6',
    category: 'Daily Life',
    title: 'Dua before Sleeping',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya.',
    translation: 'In Your Name, O Allah, I die and I live.',
    reference: 'Sahih al-Bukhari 6324',
  },
  {
    id: 'dua-7',
    category: 'Prayer & Purification',
    title: 'Dua after Completing Wudu (Ablution)',
    arabic: 'أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
    transliteration: 'Ash-hadu an la ilaha illallahu wahdahu la sharika lahu, wa ash-hadu anna Muhammadan \'abduhu wa Rasuluh. Allahummaj-\'alni minat-tawwabina waj-\'alni minal-mutatahhirin.',
    translation: 'I bear witness that there is no god but Allah alone, with no partner, and I bear witness that Muhammad is His servant and Messenger. O Allah, make me of those who repent and make me of those who purify themselves.',
    reference: 'Sunan At-Tirmidhi 55',
    virtue: 'The 8 gates of Paradise will be opened for whoever recites this after performing Wudu properly.'
  },
  {
    id: 'dua-8',
    category: 'Distress & Anxiety',
    title: 'Dua for Relief from Sorrow & Debt',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ',
    transliteration: 'Allahumma inni a\'udhu bika minal-hammi wal-hazani, wal-\'ajzi wal-kasali, wal-bukhli wal-jubni, wa dala\'id-daini wa ghalabatir-rijal.',
    translation: 'O Allah, I seek refuge in You from anxiety and grief, helplessness and laziness, stinginess and cowardice, the burden of debt and being overpowered by men.',
    reference: 'Sahih al-Bukhari 6369',
  },
  {
    id: 'dua-9',
    category: 'Health & Healing',
    title: 'Dua for the Sick / Seeking Healing',
    arabic: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِ وَأَنْتَ الشَّافِي، لاَ شِفَاءَ إِلاَّ شِفَاؤُكَ، شِفَاءً لاَ يُغَادِرُ سَقَمًا',
    transliteration: 'Allahumma Rabban-nas, adh-hibil-ba\'s, ishfi wa Antash-Shafi, la shifa\'a illa shifa\'uka, shifa\'an la yughadiru saqama.',
    translation: 'O Allah, Lord of mankind, remove the suffering; heal, for You are the Healer. There is no healing except Your healing, a healing that leaves behind no illness.',
    reference: 'Sahih al-Bukhari 5675',
  },
  {
    id: 'dua-10',
    category: 'Travel & Nature',
    title: 'Supplication for Journey & Travel',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    transliteration: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila Rabbina lamunqalibun.',
    translation: 'Glory be to Him Who has subjected this to us, and we could not have done it by ourselves. And indeed, to our Lord we shall return.',
    reference: 'Surah Az-Zukhruf (43:13-14) / Sahih Muslim 1342',
  }
];

const ASMA_NAMES_SAMPLE: AsmaName[] = [
  { number: 1, arabic: 'الرَّحْمَنُ', transliteration: 'Ar-Rahman', meaning: 'The Most Gracious', explanation: 'He who wills goodness and mercy for all His creatures continuously.' },
  { number: 2, arabic: 'الرَّحِيمُ', transliteration: 'Ar-Raheem', meaning: 'The Most Merciful', explanation: 'He who acts with extreme kindness and special mercy toward the believers.' },
  { number: 3, arabic: 'الْمَلِكُ', transliteration: 'Al-Malik', meaning: 'The Absolute Ruler', explanation: 'The Sovereign Lord, the One with absolute domain and complete authority over creation.' },
  { number: 4, arabic: 'الْقُدُّوسُ', transliteration: 'Al-Quddus', meaning: 'The Pure & Holy One', explanation: 'The Pure One who is far above all imperfection, deficiency, or flaw.' },
  { number: 5, arabic: 'السَّلاَمُ', transliteration: 'As-Salam', meaning: 'The Source of Peace', explanation: 'The Giver of Peace and Security, Who frees His servants from all danger.' },
  { number: 6, arabic: 'الْمُؤْمِنُ', transliteration: 'Al-Mu\'min', meaning: 'The Granter of Security', explanation: 'The Inspirer of Faith and Guardian who affirms truth and grants peace of mind.' },
  { number: 7, arabic: 'الْمُهَيْمِنُ', transliteration: 'Al-Muhaymin', meaning: 'The Guardian & Overseer', explanation: 'The Watcher who ensures wellbeing, preserves all affairs, and watches over creation.' },
  { number: 8, arabic: 'الْعَزِيزُ', transliteration: 'Al-Aziz', meaning: 'The Almighty & Unconquerable', explanation: 'The Victorious, Honorable One Whom nothing can overcome or diminish.' },
  { number: 9, arabic: 'الْجَبَّارُ', transliteration: 'Al-Jabbar', meaning: 'The Restorer & Compeller', explanation: 'He who mends what is broken, heals the broken-hearted, and completes all affairs.' },
  { number: 10, arabic: 'الْمُتَكَبِّرُ', transliteration: 'Al-Mutakabbir', meaning: 'The Supreme & Majestic', explanation: 'The One who possesses ultimate majesty, far above the attributes of creation.' },
  { number: 11, arabic: 'الْخَالِقُ', transliteration: 'Al-Khaliq', meaning: 'The Creator', explanation: 'The One who brings everything from non-existence into existence with perfect design.' },
  { number: 12, arabic: 'الْبَارِئُ', transliteration: 'Al-Bari\'', meaning: 'The Evolver & Maker', explanation: 'The One who shapes and constructs creation with distinct order and harmony.' },
  { number: 13, arabic: 'الْمُصَوِّرُ', transliteration: 'Al-Musawwir', meaning: 'The Fashioner of Forms', explanation: 'The Supreme Artist who gives every creature its unique appearance, form, and features.' },
  { number: 14, arabic: 'الْغَفَّارُ', transliteration: 'Al-Ghaffar', meaning: 'The All-Forgiving', explanation: 'He who repeatedly covers and forgives the shortcomings and sins of His servants.' },
  { number: 15, arabic: 'الْقَهَّارُ', transliteration: 'Al-Qahhar', meaning: 'The Subduer', explanation: 'The All-Dominant Who subdues all creation under His supreme power.' },
  { number: 16, arabic: 'الْوَهَّابُ', transliteration: 'Al-Wahhab', meaning: 'The Bestower of Gifts', explanation: 'The Unconditional Giver who continuously bestows blessings without expecting anything in return.' },
  { number: 17, arabic: 'الرَّزَّاقُ', transliteration: 'Ar-Razzaq', meaning: 'The Provider', explanation: 'The Sustainer Who guarantees sustenance and nourishment for every living soul.' },
  { number: 18, arabic: 'الْفَتَّاحُ', transliteration: 'Al-Fattah', meaning: 'The Supreme Opener', explanation: 'The Opener of doors, solver of difficulties, and revealer of truth and victory.' },
  { number: 19, arabic: 'الْعَلِيمُ', transliteration: 'Al-Aleem', meaning: 'The All-Knowing', explanation: 'The One whose knowledge encompasses everything visible and invisible, past, present, and future.' },
  { number: 20, arabic: 'الْقَابِضُ', transliteration: 'Al-Qabid', meaning: 'The Restrainer', explanation: 'The One who tightens, holding back provision or souls according to His divine wisdom.' },
  { number: 21, arabic: 'الْبَاسِطُ', transliteration: 'Al-Basit', meaning: 'The Expander', explanation: 'The One who amplifies and expands provisions, joy, and spiritual light.' },
  { number: 22, arabic: 'الْخَافِضُ', transliteration: 'Al-Khafid', meaning: 'The Abaser', explanation: 'The One who lowers the arrogant and proud through His justice.' },
  { number: 23, arabic: 'الرَّافِعُ', transliteration: 'Ar-Rafi\'', meaning: 'The Exalter', explanation: 'The One who elevates the humble, righteous, and truthful in status and rank.' },
  { number: 24, arabic: 'الْمُعِزُّ', transliteration: 'Al-Mu\'izz', meaning: 'The Bestower of Honor', explanation: 'The One who grants true dignity, honor, and strength to whomever He wills.' },
  { number: 25, arabic: 'الْمُذِلُّ', transliteration: 'Al-Mudhill', meaning: 'The Dishonorer', explanation: 'The One who humbles oppressors and leaves the unjust to their own disgrace.' },
  { number: 26, arabic: 'السَّمِيعُ', transliteration: 'As-Sami\'', meaning: 'The All-Hearing', explanation: 'The One who hears every whisper, prayer, and silent thought in all tongues.' },
  { number: 27, arabic: 'الْبَصِيرُ', transliteration: 'Al-Baseer', meaning: 'The All-Seeing', explanation: 'The One who sees all actions, intentions, and hidden secrets across all worlds.' },
  { number: 28, arabic: 'الْحَكَمُ', transliteration: 'Al-Hakam', meaning: 'The Impartial Judge', explanation: 'The Supreme Arbiter whose decisions are always just and never unfair.' },
  { number: 29, arabic: 'الْعَدْلُ', transliteration: 'Al-Adl', meaning: 'The Utterly Just', explanation: 'The Embodiment of absolute justice who treats all creation with complete fairness.' },
  { number: 30, arabic: 'الَّطِيفُ', transliteration: 'Al-Lateef', meaning: 'The Subtle & Kind', explanation: 'The One who works with quiet subtlety and gentle mercy in guiding His servants.' }
];

const HADITH_DATA: HadithBookItem[] = [
  {
    id: 'h-1',
    topic: 'Intentions & Sincerity',
    title: 'Actions Are by Intentions',
    narrator: 'Umar ibn al-Khattab (RA)',
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    translation: 'Actions are according to intentions, and every person will have only what they intended.',
    source: 'Sahih al-Bukhari 1, Sahih Muslim 1907',
    grade: 'Sahih (Authentic)',
    lesson: 'The spiritual reward for every deed depends entirely on the purity of one\'s intention for the sake of Allah alone.'
  },
  {
    id: 'h-2',
    topic: 'Good Character',
    title: 'The Perfection of Character',
    narrator: 'Abu Hurairah (RA)',
    arabic: 'إِنَّمَا بُعِثْتُ لأُتَمِّمَ صَالِحَ الأَخْلاقِ',
    translation: 'I was sent only to perfect noble character.',
    source: 'Musnad Ahmad 8952, Al-Adab al-Mufrad',
    grade: 'Sahih (Authentic)',
    lesson: 'Exemplary character, kindness, honesty, and manners are the core fruit of prophetic faith.'
  },
  {
    id: 'h-3',
    topic: 'Seeking Knowledge',
    title: 'Path to Paradise',
    narrator: 'Abu Hurairah (RA)',
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    translation: 'Whoever treads a path in search of knowledge, Allah will make easy for him a path to Paradise.',
    source: 'Sahih Muslim 2699',
    grade: 'Sahih (Authentic)',
    lesson: 'Continuous learning and seeking sacred knowledge elevates one\'s rank and opens the doors of guidance.'
  },
  {
    id: 'h-4',
    topic: 'Kindness & Mercy',
    title: 'Mercy to Creation',
    narrator: 'Abdullah ibn Amr (RA)',
    arabic: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَنُ، ارْحَمُوا مَنْ فِي الأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ',
    translation: 'Those who show mercy will be shown mercy by the Most Merciful. Show mercy to those on earth, and the One in heaven will show mercy to you.',
    source: 'Sunan At-Tirmidhi 1924',
    grade: 'Sahih (Authentic)',
    lesson: 'Compassion towards human beings, animals, and creation invites divine mercy from Allah.'
  },
  {
    id: 'h-5',
    topic: 'Remembrance of Allah',
    title: 'The Best Remembrance',
    narrator: 'Jabir ibn Abdullah (RA)',
    arabic: 'أَفْضَلُ الذِّكْرِ لاَ إِلَهَ إِلاَّ اللَّهُ، وَأَفْضَلُ الدُّعَاءِ الْحَمْدُ لِلَّهِ',
    translation: 'The best remembrance is "La ilaha illallah" (There is no god but Allah), and the best supplication is "Alhamdulillah" (Praise be to Allah).',
    source: 'Sunan At-Tirmidhi 3383',
    grade: 'Hasan (Good/Sound)',
    lesson: 'Frequent remembrance of Tawheed and gratitude purifies the heart and brings contentment.'
  }
];

export const Library: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'books' | 'duas' | 'names' | 'hadith' | 'guides' | 'bookmarks'>('books');
  const [duaCategory, setDuaCategory] = useState<string>('All');
  const [bookCategory, setBookCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Book states & modals
  const [selectedBook, setSelectedBook] = useState<IslamicBook | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<BookChapter | null>(null);
  const [initialReaderChapterIndex, setInitialReaderChapterIndex] = useState<number>(0);
  const [chapterSearchQuery, setChapterSearchQuery] = useState<string>('');
  const [aiChapterInsights, setAiChapterInsights] = useState<{ [key: string]: string }>({});
  const [loadingChapterAi, setLoadingChapterAi] = useState<boolean>(false);

  // Exact page bookmark state for books
  const [pageBookmarks, setPageBookmarks] = useState<{
    [bookId: string]: {
      bookId: string;
      chapterIndex: number;
      chapterNumber: number;
      chapterTitle: string;
      pageNumber: number;
      savedAt: string;
    };
  }>(() => {
    try {
      const saved = localStorage.getItem('nur_book_page_bookmarks');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Bookmarking local states
  const [bookmarkedDuas, setBookmarkedDuas] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nur_bookmarked_duas');
      return saved ? JSON.parse(saved) : ['dua-1', 'dua-2'];
    } catch {
      return ['dua-1', 'dua-2'];
    }
  });

  const [bookmarkedHadiths, setBookmarkedHadiths] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nur_bookmarked_hadiths');
      return saved ? JSON.parse(saved) : ['h-1'];
    } catch {
      return ['h-1'];
    }
  });

  const [bookmarkedBooks, setBookmarkedBooks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nur_bookmarked_books');
      return saved ? JSON.parse(saved) : ['book-riyad-salihin', 'book-fortress-muslim'];
    } catch {
      return ['book-riyad-salihin', 'book-fortress-muslim'];
    }
  });

  // Offline Downloaded Books state
  const [downloadedBooks, setDownloadedBooks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nur_downloaded_books');
      return saved ? JSON.parse(saved) : ['book-fortress-muslim', 'book-forty-hadith'];
    } catch {
      return ['book-fortress-muslim', 'book-forty-hadith'];
    }
  });

  const [downloadingBookId, setDownloadingBookId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<{ [key: string]: number }>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const toggleDownloadBook = (book: IslamicBook) => {
    haptics.medium();
    const isCurrentlyDownloaded = downloadedBooks.includes(book.id);

    if (isCurrentlyDownloaded) {
      setDownloadedBooks((prev) => {
        const next = prev.filter((id) => id !== book.id);
        localStorage.setItem('nur_downloaded_books', JSON.stringify(next));
        return next;
      });
      localStorage.removeItem(`nur_offline_book_${book.id}`);
      triggerToast(`Removed "${book.title}" from offline downloads.`);
    } else {
      setDownloadingBookId(book.id);
      setDownloadProgress((prev) => ({ ...prev, [book.id]: 20 }));

      setTimeout(() => {
        setDownloadProgress((prev) => ({ ...prev, [book.id]: 60 }));
      }, 200);

      setTimeout(() => {
        setDownloadProgress((prev) => ({ ...prev, [book.id]: 100 }));

        try {
          localStorage.setItem(`nur_offline_book_${book.id}`, JSON.stringify(book));
        } catch (err) {
          console.warn('LocalStorage error caching book', err);
        }

        setDownloadedBooks((prev) => {
          const next = Array.from(new Set([...prev, book.id]));
          localStorage.setItem('nur_downloaded_books', JSON.stringify(next));
          return next;
        });

        setDownloadingBookId(null);
        haptics.success();
        triggerToast(`"${book.title}" is now downloaded & available offline!`);
      }, 600);
    }
  };

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedNameModal, setSelectedNameModal] = useState<AsmaName | null>(null);

  // Toggle book bookmark
  const toggleBookBookmark = (id: string) => {
    haptics.medium();
    setBookmarkedBooks((prev) => {
      const next = prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id];
      localStorage.setItem('nur_bookmarked_books', JSON.stringify(next));
      return next;
    });
  };

  const savePageBookmark = (bookId: string, chapterIndex: number, chapterNumber: number, chapterTitle: string, pageNumber: number) => {
    haptics.success();
    setPageBookmarks((prev) => {
      const updated = {
        ...prev,
        [bookId]: {
          bookId,
          chapterIndex,
          chapterNumber,
          chapterTitle,
          pageNumber,
          savedAt: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        }
      };
      localStorage.setItem('nur_book_page_bookmarks', JSON.stringify(updated));
      return updated;
    });

    setBookmarkedBooks((prev) => {
      if (!prev.includes(bookId)) {
        const next = [...prev, bookId];
        localStorage.setItem('nur_bookmarked_books', JSON.stringify(next));
        return next;
      }
      return prev;
    });
    triggerToast(`Bookmark saved at Page ${pageNumber} (${chapterTitle})!`);
  };

  const removePageBookmark = (bookId: string) => {
    haptics.medium();
    setPageBookmarks((prev) => {
      const updated = { ...prev };
      delete updated[bookId];
      localStorage.setItem('nur_book_page_bookmarks', JSON.stringify(updated));
      return updated;
    });
    triggerToast('Page bookmark removed.');
  };

  // Save bookmarks
  const toggleDuaBookmark = (id: string) => {
    haptics.medium();
    setBookmarkedDuas((prev) => {
      const next = prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id];
      localStorage.setItem('nur_bookmarked_duas', JSON.stringify(next));
      return next;
    });
  };

  const toggleHadithBookmark = (id: string) => {
    haptics.medium();
    setBookmarkedHadiths((prev) => {
      const next = prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id];
      localStorage.setItem('nur_bookmarked_hadiths', JSON.stringify(next));
      return next;
    });
  };

  const copyToClipboard = (text: string, id: string) => {
    haptics.light();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const speakArabic = (text: string) => {
    haptics.selection();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Filtered lists
  const bookCategories = [
    'All',
    'Downloaded Offline',
    'Hadith & Character',
    'Adhkar & Supplications',
    'Seerah & Biography',
    'Ethics & Manners',
    'Fundamentals & Creed'
  ];

  const filteredBooks = ISLAMIC_BOOKS_DATA.filter((book) => {
    let matchesCategory = false;
    if (bookCategory === 'All') {
      matchesCategory = true;
    } else if (bookCategory === 'Downloaded Offline') {
      matchesCategory = downloadedBooks.includes(book.id);
    } else {
      matchesCategory = book.category === bookCategory;
    }

    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;

    const matchesTitle = book.title.toLowerCase().includes(query);
    const matchesArabic = book.arabicTitle.toLowerCase().includes(query);
    const matchesAuthor = book.author.toLowerCase().includes(query);
    const matchesDesc = book.description.toLowerCase().includes(query);
    const matchesCat = book.category.toLowerCase().includes(query);
    const matchesChapters = book.chapters.some(
      (ch) =>
        ch.title.toLowerCase().includes(query) ||
        (ch.arabicTitle && ch.arabicTitle.includes(query)) ||
        ch.summary.toLowerCase().includes(query) ||
        ch.keyTakeaway.toLowerCase().includes(query)
    );

    return matchesCategory && (matchesTitle || matchesArabic || matchesAuthor || matchesDesc || matchesCat || matchesChapters);
  });

  const handleFetchChapterInsight = async (bookTitle: string, chapter: BookChapter) => {
    if (aiChapterInsights[chapter.id]) return;
    haptics.light();
    setLoadingChapterAi(true);
    try {
      const result = await getBookChapterInsight(
        bookTitle,
        chapter.title,
        chapter.contentTranslation || chapter.summary
      );
      setAiChapterInsights((prev) => ({ ...prev, [chapter.id]: result }));
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unable to generate insight right now.';
      setAiChapterInsights((prev) => ({ ...prev, [chapter.id]: `Could not load scholarly insight: ${errMsg}` }));
    } finally {
      setLoadingChapterAi(false);
    }
  };

  const duaCategories = ['All', 'Morning & Evening', 'Daily Life', 'Distress & Anxiety', 'Prayer & Purification', 'Health & Healing', 'Travel & Nature'];

  const filteredDuas = DUAS_DATA.filter((item) => {
    const matchesCategory = duaCategory === 'All' || item.category === duaCategory;
    const matchesSearch = searchQuery === '' || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.arabic.includes(searchQuery) ||
      item.transliteration.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.translation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredNames = ASMA_NAMES_SAMPLE.filter((n) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return n.transliteration.toLowerCase().includes(q) ||
           n.meaning.toLowerCase().includes(q) ||
           n.arabic.includes(q) ||
           n.number.toString() === q;
  });

  const filteredHadiths = HADITH_DATA.filter((h) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return h.title.toLowerCase().includes(q) ||
           h.topic.toLowerCase().includes(q) ||
           h.arabic.includes(q) ||
           h.translation.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-12 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 right-6 z-50 bg-stone-900/95 text-amber-300 border border-amber-500/40 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-bold backdrop-blur-md"
          >
            <i className="fa-solid fa-circle-check text-emerald-400 text-sm"></i>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 md:p-8 bg-gradient-to-br from-emerald-950 via-stone-900 to-emerald-900 text-white overflow-hidden shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold uppercase tracking-widest">
              <i className="fa-solid fa-book-bookmark text-amber-400"></i>
              Treasury of Wisdom
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Islamic Knowledge Library
            </h1>
            <p className="text-xs md:text-sm text-stone-300 font-medium leading-relaxed">
              Read classical Islamic masterpieces, authentic supplications (Hisn al-Muslim), 99 Names of Allah, prophetic Hadiths, and worship guides.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 self-start md:self-auto">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 font-quran text-2xl font-bold flex items-center justify-center">
              كتاب
            </div>
            <div>
              <p className="text-xs font-bold text-amber-300">Sacred Knowledge</p>
              <p className="text-[11px] text-stone-300">"Read in the name of your Lord." (96:1)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200/60 dark:border-white/10 pb-3">
        {[
          { id: 'books', label: 'Classical Books', icon: 'fa-book-journal-whills', badge: ISLAMIC_BOOKS_DATA.length },
          { id: 'duas', label: 'Supplications & Duas', icon: 'fa-hands-praying', badge: DUAS_DATA.length },
          { id: 'names', label: '99 Names of Allah', icon: 'fa-crown', badge: 99 },
          { id: 'hadith', label: 'Hadith Library', icon: 'fa-book-open-reader', badge: HADITH_DATA.length },
          { id: 'guides', label: 'Worship Guides', icon: 'fa-clipboard-list' },
          { id: 'bookmarks', label: 'Saved Treasures', icon: 'fa-bookmark', badge: bookmarkedDuas.length + bookmarkedHadiths.length + bookmarkedBooks.length },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                haptics.selection();
                setActiveTab(tab.id as any);
              }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 active:scale-95 ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-stone-100 dark:bg-stone-900/60 text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800'
              }`}
            >
              <i className={`fa-solid ${tab.icon} ${isActive ? 'text-amber-300' : 'text-stone-400'}`}></i>
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-stone-200 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Global Search Filter */}
      {activeTab !== 'guides' && activeTab !== 'bookmarks' && (
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm"></i>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'books'
                ? 'Search classical books by title, author, or keyword...'
                : activeTab === 'duas'
                ? 'Search supplications by keyword, category, or Arabic...'
                : activeTab === 'names'
                ? 'Search 99 Names by transliteration, Arabic, or meaning...'
                : 'Search Hadiths by topic, narrator, or keyword...'
            }
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-white/10 text-xs font-semibold placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs"
            >
              <i className="fa-solid fa-circle-xmark"></i>
            </button>
          )}
        </div>
      )}

      {/* TAB 0: CLASSICAL BOOKS */}
      {activeTab === 'books' && (
        <div className="space-y-6">
          {/* Category Filter Pills & Search Results Count */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {bookCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    haptics.selection();
                    setBookCategory(cat);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    bookCategory === cat
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-900/40 text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {searchQuery && (
              <div className="flex items-center gap-2 shrink-0 text-xs text-stone-500 dark:text-stone-400 font-medium">
                <span>Found <strong className="text-emerald-700 dark:text-amber-300 font-bold">{filteredBooks.length}</strong> {filteredBooks.length === 1 ? 'book' : 'books'}</span>
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-2.5 py-1 rounded-lg bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-stone-700 dark:text-stone-300 font-bold text-[11px] transition-colors flex items-center gap-1"
                >
                  <i className="fa-solid fa-xmark"></i>
                  <span>Clear Search</span>
                </button>
              </div>
            )}
          </div>

          {/* Books List Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            {filteredBooks.length === 0 ? (
              <div className="col-span-full text-center py-12 rounded-3xl bg-white dark:bg-stone-900/40 border border-stone-200/60 dark:border-stone-800 p-6 space-y-3">
                <i className="fa-solid fa-book-bookmark text-4xl text-stone-300 dark:text-stone-700 block"></i>
                <div>
                  <p className="text-sm font-bold text-stone-700 dark:text-stone-300">No Islamic books found</p>
                  <p className="text-xs text-stone-400 mt-1">
                    No books matched {searchQuery ? `"${searchQuery}"` : 'the selected filter'}.
                  </p>
                </div>
                {(searchQuery || bookCategory !== 'All') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setBookCategory('All');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2"
                  >
                    <i className="fa-solid fa-rotate-left"></i>
                    <span>Reset Search & Filters</span>
                  </button>
                )}
              </div>
            ) : (
              filteredBooks.map((book) => {
                const isSaved = bookmarkedBooks.includes(book.id);
                return (
                  <div
                    key={book.id}
                    className="ios-glass ios-card rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-xl overflow-hidden p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 group hover:border-amber-500/40 transition-all duration-300"
                  >
                    {/* Book Cover 3D Hardcover Image Thumbnail */}
                    <div className="relative shrink-0 w-36 sm:w-40 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-stone-300 dark:border-stone-700 bg-stone-900 group-hover:scale-102 transition-transform duration-300 mx-auto sm:mx-0 flex items-center justify-center before:absolute before:left-0 before:top-0 before:bottom-0 before:w-2 before:bg-gradient-to-r before:from-white/30 before:to-transparent before:z-10">
                      {book.coverImage ? (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${book.coverGradient} p-4 flex flex-col justify-between text-white`}>
                          <i className={`fa-solid ${book.icon} text-2xl text-amber-300`}></i>
                          <div>
                            <p className="font-quran text-xs text-amber-200" dir="rtl">{book.arabicTitle}</p>
                            <h4 className="font-bold text-xs truncate mt-1">{book.title}</h4>
                          </div>
                        </div>
                      )}

                      {/* Subtle lighting overlay & category tag */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10 pointer-events-none"></div>
                      <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 font-extrabold text-[9px] uppercase tracking-wider shadow-md z-20">
                        {book.category}
                      </div>
                    </div>

                    {/* Book Details Body */}
                    <div className="flex-1 flex flex-col justify-between space-y-3 min-w-0">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-quran text-base sm:text-lg text-emerald-800 dark:text-amber-300 font-bold truncate" dir="rtl">
                              {book.arabicTitle}
                            </p>
                            <h3 className="text-sm sm:text-base font-extrabold text-stone-900 dark:text-stone-100 leading-snug group-hover:text-emerald-700 dark:group-hover:text-amber-300 transition-colors">
                              {book.title}
                            </h3>
                          </div>

                          <button
                            onClick={() => toggleBookBookmark(book.id)}
                            className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs transition-colors shrink-0 ${
                              isSaved
                                ? 'bg-amber-500 text-stone-950 shadow-xs'
                                : 'bg-stone-100 dark:bg-stone-800 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                            }`}
                            title="Save to Bookmarks"
                          >
                            <i className="fa-solid fa-bookmark"></i>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-medium">
                          <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold truncate">
                            <i className="fa-solid fa-pen-nib text-[10px]"></i>
                            {book.author}
                          </span>
                          <span>•</span>
                          <span className="text-[11px] font-mono opacity-80 shrink-0">{book.authorYear}</span>
                        </div>

                        {/* Saved Page Bookmark Indicator */}
                        {pageBookmarks[book.id] && (
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                            <i className="fa-solid fa-bookmark text-amber-500"></i>
                            <span className="truncate">
                              Saved at Page {pageBookmarks[book.id].pageNumber} ({pageBookmarks[book.id].chapterTitle})
                            </span>
                          </div>
                        )}

                        <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-serif line-clamp-2">
                          {book.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-stone-200/50 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px] font-bold text-stone-500 dark:text-stone-400">
                          <span className="shrink-0">
                            <i className="fa-solid fa-list-ol text-amber-500 mr-1"></i>
                            {book.totalChapters} Ch.
                          </span>
                          <span className="hidden xs:inline">•</span>
                          <span className="shrink-0">
                            <i className="fa-solid fa-star text-amber-400 mr-1"></i>
                            {book.rating}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {pageBookmarks[book.id] ? (
                            <>
                              <button
                                onClick={() => {
                                  haptics.selection();
                                  const saved = pageBookmarks[book.id];
                                  setSelectedBook(book);
                                  setSelectedChapter(book.chapters[saved.chapterIndex] || book.chapters[0]);
                                  setInitialReaderChapterIndex(saved.chapterIndex);
                                }}
                                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center gap-1.5 shrink-0"
                              >
                                <i className="fa-solid fa-bookmark"></i>
                                <span>Resume (Pg {pageBookmarks[book.id].pageNumber})</span>
                              </button>

                              <button
                                onClick={() => {
                                  haptics.selection();
                                  setSelectedBook(book);
                                  setSelectedChapter(book.chapters[0] || null);
                                  setInitialReaderChapterIndex(0);
                                }}
                                className="px-2.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 font-bold text-xs transition-colors"
                                title="Read from beginning"
                              >
                                <i className="fa-solid fa-arrow-rotate-left mr-1"></i>
                                <span>Start</span>
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => {
                                haptics.selection();
                                setSelectedBook(book);
                                setSelectedChapter(book.chapters[0] || null);
                                setInitialReaderChapterIndex(0);
                              }}
                              className="px-3.5 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all flex items-center gap-1.5 shrink-0"
                            >
                              <i className="fa-solid fa-book-open"></i>
                              <span>Read Book</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* REALISTIC PHYSICAL BOOK READER MODAL */}
      {selectedBook && (
        <RealisticBookReader
          book={selectedBook}
          initialChapterIndex={initialReaderChapterIndex}
          onClose={() => {
            setSelectedBook(null);
            setSelectedChapter(null);
          }}
          isBookmarked={bookmarkedBooks.includes(selectedBook.id)}
          onToggleBookmark={() => toggleBookBookmark(selectedBook.id)}
          savedPageBookmark={pageBookmarks[selectedBook.id] || null}
          onSavePageBookmark={(chIdx, pgNum, chTitle) => {
            const ch = selectedBook.chapters[chIdx];
            savePageBookmark(selectedBook.id, chIdx, ch?.chapterNumber || chIdx + 1, chTitle, pgNum);
          }}
          onRemovePageBookmark={() => removePageBookmark(selectedBook.id)}
          speakArabic={speakArabic}
          copyToClipboard={copyToClipboard}
          copiedId={copiedId}
          isDownloaded={downloadedBooks.includes(selectedBook.id)}
          onToggleDownload={() => toggleDownloadBook(selectedBook)}
          isDownloading={downloadingBookId === selectedBook.id}
          downloadProgress={downloadProgress[selectedBook.id] || 0}
        />
      )}

      {/* TAB 1: DUAS & SUPPLICATIONS */}
      {activeTab === 'duas' && (
        <div className="space-y-5">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {duaCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  haptics.selection();
                  setDuaCategory(cat);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  duaCategory === cat
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-900/40 text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Duas List */}
          <div className="space-y-4">
            {filteredDuas.length === 0 ? (
              <div className="text-center py-12 rounded-3xl bg-white dark:bg-stone-900/40 border border-stone-200/60 dark:border-stone-800 p-6">
                <i className="fa-solid fa-hands-praying text-4xl text-stone-300 dark:text-stone-700 mb-3 block"></i>
                <p className="text-sm font-bold text-stone-700 dark:text-stone-300">No supplications found</p>
                <p className="text-xs text-stone-400 mt-1">Try searching for a different word or select another category.</p>
              </div>
            ) : (
              filteredDuas.map((dua) => {
                const isSaved = bookmarkedDuas.includes(dua.id);
                return (
                  <div
                    key={dua.id}
                    className="ios-glass ios-card p-5 md:p-6 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-lg space-y-4 relative overflow-hidden group transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-amber-400 text-[10px] font-extrabold uppercase tracking-wider">
                          {dua.category}
                        </span>
                        <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 mt-1.5">
                          {dua.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => speakArabic(dua.arabic)}
                          className="w-8 h-8 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 flex items-center justify-center text-xs hover:bg-emerald-500 hover:text-white transition-colors"
                          title="Listen to Arabic Audio"
                        >
                          <i className="fa-solid fa-volume-high"></i>
                        </button>
                        <button
                          onClick={() => copyToClipboard(`${dua.title}\n\n${dua.arabic}\n\n${dua.transliteration}\n\n${dua.translation}\n\nSource: ${dua.reference}`, dua.id)}
                          className="w-8 h-8 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 flex items-center justify-center text-xs hover:bg-emerald-500 hover:text-white transition-colors"
                          title="Copy Dua text"
                        >
                          <i className={`fa-solid ${copiedId === dua.id ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
                        </button>
                        <button
                          onClick={() => toggleDuaBookmark(dua.id)}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs transition-colors ${
                            isSaved
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-400 hover:text-amber-500'
                          }`}
                          title="Save to Bookmarks"
                        >
                          <i className="fa-solid fa-bookmark"></i>
                        </button>
                      </div>
                    </div>

                    {/* Arabic Calligraphy Display */}
                    <div className="p-4 md:p-5 rounded-2xl bg-amber-500/5 dark:bg-amber-400/5 border border-amber-500/10 text-right">
                      <p className="font-quran text-2xl md:text-3xl leading-relaxed text-emerald-950 dark:text-amber-300 font-bold" dir="rtl">
                        {dua.arabic}
                      </p>
                    </div>

                    {/* Transliteration */}
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 italic leading-relaxed">
                        "{dua.transliteration}"
                      </p>
                    </div>

                    {/* English Translation */}
                    <p className="text-xs md:text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-medium">
                      {dua.translation}
                    </p>

                    {/* Virtue & Reference */}
                    <div className="pt-3 border-t border-stone-200/40 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                      <span className="text-stone-400 dark:text-stone-500 font-bold">
                        <i className="fa-solid fa-book-bookmark mr-1.5 text-amber-500"></i>
                        {dua.reference}
                      </span>
                      {dua.virtue && (
                        <span className="text-emerald-700 dark:text-amber-400 font-semibold bg-emerald-500/10 dark:bg-amber-400/10 px-2.5 py-1 rounded-lg">
                          ✨ {dua.virtue}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: 99 NAMES OF ALLAH */}
      {activeTab === 'names' && (
        <div className="space-y-6">
          {/* Highlight Banner */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-900 to-teal-950 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg border border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center font-quran text-3xl text-amber-300 font-bold shadow-sm">
                الله
              </div>
              <div>
                <h3 className="text-base font-extrabold text-amber-300">Asma-ul-Husna (The Most Beautiful Names)</h3>
                <p className="text-xs text-stone-300 mt-0.5">
                  "To Allah belong the Most Beautiful Names, so call upon Him by them." (7:180)
                </p>
              </div>
            </div>
            <span className="text-xs font-extrabold bg-amber-400/20 border border-amber-300/30 text-amber-300 px-3 py-1.5 rounded-xl">
              Prophetic Hadith: 99 Names
            </span>
          </div>

          {/* Names Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {filteredNames.map((item) => (
              <button
                key={item.number}
                onClick={() => {
                  haptics.selection();
                  setSelectedNameModal(item);
                }}
                className="ios-glass p-4 rounded-2xl border border-stone-200/60 dark:border-white/10 hover:border-amber-500/50 transition-all text-center flex flex-col items-center justify-between group active:scale-95 shadow-sm hover:shadow-md"
              >
                <div className="w-full flex justify-between items-center text-[10px] text-stone-400 font-extrabold mb-1">
                  <span className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
                    {item.number}
                  </span>
                  <i className="fa-solid fa-circle-info opacity-0 group-hover:opacity-100 text-amber-500 transition-opacity"></i>
                </div>
                <p className="font-quran text-2xl font-bold text-emerald-950 dark:text-amber-300 my-1 group-hover:scale-105 transition-transform" dir="rtl">
                  {item.arabic}
                </p>
                <div>
                  <p className="text-xs font-bold text-stone-800 dark:text-stone-100">{item.transliteration}</p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 font-medium line-clamp-1">{item.meaning}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Name Detail Modal */}
          {selectedNameModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-5 relative">
                <button
                  onClick={() => setSelectedNameModal(null)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 flex items-center justify-center text-xs hover:bg-stone-200"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>

                <div className="text-center space-y-2">
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-extrabold">
                    Name #{selectedNameModal.number} of 99
                  </span>
                  <h2 className="font-quran text-4xl text-emerald-950 dark:text-amber-300 font-bold pt-2" dir="rtl">
                    {selectedNameModal.arabic}
                  </h2>
                  <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
                    {selectedNameModal.transliteration}
                  </h3>
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    "{selectedNameModal.meaning}"
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-800 text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-medium">
                  {selectedNameModal.explanation}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => speakArabic(selectedNameModal.arabic)}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-volume-high"></i>
                    Pronounce Name
                  </button>
                  <button
                    onClick={() => setSelectedNameModal(null)}
                    className="px-4 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 font-bold text-xs text-stone-700 dark:text-stone-300 hover:bg-stone-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: HADITH LIBRARY */}
      {activeTab === 'hadith' && (
        <div className="space-y-4">
          {filteredHadiths.length === 0 ? (
            <div className="text-center py-12 rounded-3xl bg-white dark:bg-stone-900/40 border border-stone-200/60 dark:border-stone-800 p-6">
              <i className="fa-solid fa-book-open-reader text-4xl text-stone-300 dark:text-stone-700 mb-3 block"></i>
              <p className="text-sm font-bold text-stone-700 dark:text-stone-300">No Hadiths found</p>
              <p className="text-xs text-stone-400 mt-1">Try another search keyword.</p>
            </div>
          ) : (
            filteredHadiths.map((h) => {
              const isSaved = bookmarkedHadiths.includes(h.id);
              return (
                <div
                  key={h.id}
                  className="ios-glass ios-card p-5 md:p-6 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-lg space-y-4 relative"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold uppercase tracking-wider">
                        {h.topic}
                      </span>
                      <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 mt-1.5">
                        {h.title}
                      </h3>
                      <p className="text-xs text-stone-400 font-semibold">Narrated by: {h.narrator}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => speakArabic(h.arabic)}
                        className="w-8 h-8 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 flex items-center justify-center text-xs hover:bg-emerald-500 hover:text-white transition-colors"
                        title="Listen to Arabic"
                      >
                        <i className="fa-solid fa-volume-high"></i>
                      </button>
                      <button
                        onClick={() => copyToClipboard(`${h.title}\n\nNarrated by: ${h.narrator}\n\n${h.arabic}\n\n${h.translation}\n\nSource: ${h.source}`, h.id)}
                        className="w-8 h-8 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 flex items-center justify-center text-xs hover:bg-emerald-500 hover:text-white transition-colors"
                        title="Copy Hadith"
                      >
                        <i className={`fa-solid ${copiedId === h.id ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
                      </button>
                      <button
                        onClick={() => toggleHadithBookmark(h.id)}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs transition-colors ${
                          isSaved
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-400 hover:text-amber-500'
                        }`}
                        title="Save Hadith"
                      >
                        <i className="fa-solid fa-bookmark"></i>
                      </button>
                    </div>
                  </div>

                  {/* Arabic Text */}
                  <div className="p-4 rounded-2xl bg-indigo-500/5 dark:bg-indigo-400/5 border border-indigo-500/10 text-right">
                    <p className="font-quran text-xl md:text-2xl leading-relaxed text-indigo-950 dark:text-indigo-200 font-bold" dir="rtl">
                      {h.arabic}
                    </p>
                  </div>

                  {/* Translation */}
                  <p className="text-xs md:text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-medium">
                    "{h.translation}"
                  </p>

                  {/* Key Lesson Box */}
                  <div className="p-3.5 rounded-xl bg-stone-100/70 dark:bg-stone-900/60 border border-stone-200/50 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300 flex items-start gap-2.5">
                    <i className="fa-solid fa-lightbulb text-amber-500 mt-0.5 text-sm"></i>
                    <div>
                      <span className="font-extrabold text-stone-900 dark:text-stone-100 block">Core Wisdom:</span>
                      <p className="mt-0.5">{h.lesson}</p>
                    </div>
                  </div>

                  {/* Source Footer */}
                  <div className="pt-2 border-t border-stone-200/40 dark:border-white/5 flex justify-between items-center text-[11px] text-stone-400 font-bold">
                    <span><i className="fa-solid fa-book mr-1 text-emerald-500"></i> {h.source}</span>
                    <span className="text-emerald-600 dark:text-amber-400">{h.grade}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: WORSHIP GUIDES */}
      {activeTab === 'guides' && (
        <div className="space-y-6">
          {/* Salah Rakat Guide */}
          <div className="ios-glass ios-card p-6 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-lg space-y-4">
            <div className="flex items-center gap-3 border-b border-stone-200/40 dark:border-white/5 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-amber-400 flex items-center justify-center text-lg font-bold">
                <i className="fa-solid fa-mosque"></i>
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">Daily Salah (Prayer) Rakat Summary</h3>
                <p className="text-xs text-stone-400">Essential guide for obligatory (Fard) and Sunnah prayers.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700 dark:text-stone-300">
                <thead>
                  <tr className="border-b border-stone-200/60 dark:border-stone-800 uppercase tracking-wider text-[10px] text-stone-400 font-extrabold">
                    <th className="py-2.5 px-3">Prayer</th>
                    <th className="py-2.5 px-3">Sunnah Before</th>
                    <th className="py-2.5 px-3 font-extrabold text-emerald-600 dark:text-amber-400">Fard (Obligatory)</th>
                    <th className="py-2.5 px-3">Sunnah After</th>
                    <th className="py-2.5 px-3">Witr</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/40 dark:divide-stone-800/60 font-semibold">
                  <tr className="hover:bg-stone-50 dark:hover:bg-white/5">
                    <td className="py-3 px-3 font-bold text-stone-900 dark:text-stone-100">Fajr (Dawn)</td>
                    <td className="py-3 px-3">2 Rakat</td>
                    <td className="py-3 px-3 font-bold text-emerald-600 dark:text-amber-400">2 Rakat</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                  </tr>
                  <tr className="hover:bg-stone-50 dark:hover:bg-white/5">
                    <td className="py-3 px-3 font-bold text-stone-900 dark:text-stone-100">Dhuhr (Noon)</td>
                    <td className="py-3 px-3">4 Rakat</td>
                    <td className="py-3 px-3 font-bold text-emerald-600 dark:text-amber-400">4 Rakat</td>
                    <td className="py-3 px-3">2 Rakat</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                  </tr>
                  <tr className="hover:bg-stone-50 dark:hover:bg-white/5">
                    <td className="py-3 px-3 font-bold text-stone-900 dark:text-stone-100">Asr (Afternoon)</td>
                    <td className="py-3 px-3 text-stone-400">4 (Optional)</td>
                    <td className="py-3 px-3 font-bold text-emerald-600 dark:text-amber-400">4 Rakat</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                  </tr>
                  <tr className="hover:bg-stone-50 dark:hover:bg-white/5">
                    <td className="py-3 px-3 font-bold text-stone-900 dark:text-stone-100">Maghrib (Sunset)</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                    <td className="py-3 px-3 font-bold text-emerald-600 dark:text-amber-400">3 Rakat</td>
                    <td className="py-3 px-3">2 Rakat</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                  </tr>
                  <tr className="hover:bg-stone-50 dark:hover:bg-white/5">
                    <td className="py-3 px-3 font-bold text-stone-900 dark:text-stone-100">Isha (Night)</td>
                    <td className="py-3 px-3 text-stone-400">-</td>
                    <td className="py-3 px-3 font-bold text-emerald-600 dark:text-amber-400">4 Rakat</td>
                    <td className="py-3 px-3">2 Rakat</td>
                    <td className="py-3 px-3 font-bold text-indigo-600 dark:text-indigo-400">3 Rakat</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Step-by-Step Wudu Guide */}
          <div className="ios-glass ios-card p-6 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-lg space-y-4">
            <div className="flex items-center gap-3 border-b border-stone-200/40 dark:border-white/5 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-lg font-bold">
                <i className="fa-solid fa-droplet"></i>
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">Step-by-Step Wudu (Ablution)</h3>
                <p className="text-xs text-stone-400">The purification required before ritual prayer.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { step: 1, name: 'Intention & Bismillah', desc: 'Make intention in the heart and say "Bismillah".' },
                { step: 2, name: 'Wash Hands (3x)', desc: 'Wash hands up to the wrists, between fingers.' },
                { step: 3, name: 'Rinse Mouth & Nose (3x)', desc: 'Rinse mouth with water and sniff water into nostrils.' },
                { step: 4, name: 'Wash Face (3x)', desc: 'Wash face thoroughly from hairline to chin, ear to ear.' },
                { step: 5, name: 'Wash Arms (3x)', desc: 'Wash right arm then left arm up to and including elbow.' },
                { step: 6, name: 'Wipe Head & Ears', desc: 'Wipe wet hands over hair from front to back and wipe ears.' },
                { step: 7, name: 'Wash Feet (3x)', desc: 'Wash right foot then left foot up to and including ankles.' },
                { step: 8, name: 'Recite Shahada Dua', desc: 'Recite Ash-hadu an la ilaha illallahu...' },
              ].map((s) => (
                <div key={s.step} className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/60 dark:border-stone-800 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-extrabold flex items-center justify-center">
                      {s.step}
                    </span>
                    <i className="fa-solid fa-check-circle text-xs text-stone-300 dark:text-stone-700"></i>
                  </div>
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100 mt-2">{s.name}</p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Friday Jumu'ah Sunnah Checklist */}
          <div className="ios-glass ios-card p-6 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-lg space-y-4">
            <div className="flex items-center gap-3 border-b border-stone-200/40 dark:border-white/5 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-lg font-bold">
                <i className="fa-solid fa-sun"></i>
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">Friday (Jumu'ah) Sunnah Checklist</h3>
                <p className="text-xs text-stone-400">Recommended acts for the best day of the week.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                { title: 'Perform Ghusl (Ritual Bath)', detail: 'Purify the body before attending Friday congregation.' },
                { title: 'Read Surah Al-Kahf', detail: 'A light will shine for you between this Friday and the next.' },
                { title: 'Send Excessive Salawat', detail: 'Invoke blessings upon Prophet Muhammad ﷺ abundantly.' },
                { title: 'Wear Clean Clothes & Attar', detail: 'Adorn clean garments and non-alcoholic fragrance.' },
                { title: 'Arrive Early at the Mosque', detail: 'Listen attentively to the Khutbah (sermon) without distraction.' },
                { title: 'Make Dua during the Special Hour', detail: 'Seek the hour of response on Friday afternoon before Maghrib.' },
              ].map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-amber-500/5 dark:bg-amber-400/5 border border-amber-500/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xs font-bold mt-0.5">
                    ✓
                  </div>
                  <div>
                    <p className="font-bold text-stone-900 dark:text-stone-100">{item.title}</p>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SAVED TREASURES (BOOKMARKS) */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">
              Your Bookmarked Treasures ({bookmarkedBooks.length + bookmarkedDuas.length + bookmarkedHadiths.length})
            </h3>
          </div>

          {bookmarkedBooks.length === 0 && bookmarkedDuas.length === 0 && bookmarkedHadiths.length === 0 ? (
            <div className="text-center py-16 rounded-3xl bg-white dark:bg-stone-900/40 border border-stone-200/60 dark:border-stone-800 p-6 space-y-2">
              <i className="fa-solid fa-bookmark text-4xl text-stone-300 dark:text-stone-700"></i>
              <p className="text-sm font-bold text-stone-700 dark:text-stone-300">No bookmarks saved yet</p>
              <p className="text-xs text-stone-400">Tap the bookmark icon on any Book, Dua, or Hadith to save it here for quick access.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Saved Books */}
              {bookmarkedBooks.map((bId) => {
                const book = ISLAMIC_BOOKS_DATA.find((b) => b.id === bId);
                if (!book) return null;
                return (
                  <div key={book.id} className="ios-glass p-5 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-md space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold uppercase">
                        Book • {book.category}
                      </span>
                      <button
                        onClick={() => toggleBookBookmark(book.id)}
                        className="text-xs text-amber-500 hover:text-red-500 font-bold"
                      >
                        <i className="fa-solid fa-trash mr-1"></i> Remove
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      {book.coverImage && (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          referrerPolicy="no-referrer"
                          className="w-16 aspect-[3/4] object-cover rounded-xl shadow-md shrink-0 border border-stone-200 dark:border-stone-700"
                        />
                      )}
                      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-extrabold text-stone-900 dark:text-stone-100">{book.title}</h4>
                          <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">{book.author} ({book.authorYear})</p>
                          {pageBookmarks[book.id] && (
                            <div className="flex items-center gap-1.5 mt-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                              <i className="fa-solid fa-bookmark text-amber-500"></i>
                              <span>
                                Saved at Page {pageBookmarks[book.id].pageNumber} ({pageBookmarks[book.id].chapterTitle})
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                          {pageBookmarks[book.id] ? (
                            <button
                              onClick={() => {
                                haptics.selection();
                                const saved = pageBookmarks[book.id];
                                setSelectedBook(book);
                                setSelectedChapter(book.chapters[saved.chapterIndex] || book.chapters[0]);
                                setInitialReaderChapterIndex(saved.chapterIndex);
                              }}
                              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-xs shadow-xs active:scale-95 transition-all flex items-center gap-1.5"
                            >
                              <i className="fa-solid fa-bookmark"></i>
                              <span>Resume (Pg {pageBookmarks[book.id].pageNumber})</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                haptics.selection();
                                setSelectedBook(book);
                                setSelectedChapter(book.chapters[0] || null);
                                setInitialReaderChapterIndex(0);
                              }}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs active:scale-95 transition-all flex items-center gap-1.5"
                            >
                              <i className="fa-solid fa-book-open"></i>
                              <span>Read</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Saved Duas */}
              {bookmarkedDuas.map((duaId) => {
                const dua = DUAS_DATA.find((d) => d.id === duaId);
                if (!dua) return null;
                return (
                  <div key={dua.id} className="ios-glass p-5 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-md space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-amber-400 text-[10px] font-extrabold uppercase">
                        Dua • {dua.category}
                      </span>
                      <button
                        onClick={() => toggleDuaBookmark(dua.id)}
                        className="text-xs text-amber-500 hover:text-red-500 font-bold"
                      >
                        <i className="fa-solid fa-trash mr-1"></i> Remove
                      </button>
                    </div>
                    <h4 className="text-sm font-extrabold text-stone-900 dark:text-stone-100">{dua.title}</h4>
                    <p className="font-quran text-xl text-emerald-950 dark:text-amber-300 text-right leading-relaxed" dir="rtl">{dua.arabic}</p>
                    <p className="text-xs text-stone-600 dark:text-stone-300 font-medium">{dua.translation}</p>
                  </div>
                );
              })}

              {/* Saved Hadiths */}
              {bookmarkedHadiths.map((hId) => {
                const h = HADITH_DATA.find((item) => item.id === hId);
                if (!h) return null;
                return (
                  <div key={h.id} className="ios-glass p-5 rounded-3xl border border-stone-200/60 dark:border-white/10 shadow-md space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold uppercase">
                        Hadith • {h.topic}
                      </span>
                      <button
                        onClick={() => toggleHadithBookmark(h.id)}
                        className="text-xs text-amber-500 hover:text-red-500 font-bold"
                      >
                        <i className="fa-solid fa-trash mr-1"></i> Remove
                      </button>
                    </div>
                    <h4 className="text-sm font-extrabold text-stone-900 dark:text-stone-100">{h.title}</h4>
                    <p className="font-quran text-lg text-indigo-950 dark:text-indigo-200 text-right leading-relaxed" dir="rtl">{h.arabic}</p>
                    <p className="text-xs text-stone-600 dark:text-stone-300 font-medium">"{h.translation}"</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Library;
