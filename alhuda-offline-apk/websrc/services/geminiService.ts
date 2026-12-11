const API_BASE = ((import.meta as any).env?.VITE_API_BASE_URL || 'https://al-huda.ai.studio').replace(/\/$/, '');

async function postApi<T>(endpoint: string, body?: unknown): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload?.error === 'string' && payload.error
      ? payload.error
      : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export const getIslamicInsight = async (
  query: string,
  history: { role: string; parts: { text?: string }[] }[] = []
): Promise<string> => {
  const data = await postApi<{ text: string }>('/api/scholar-chat', { query, history });
  return data.text;
};

export const getDailyVerseInsight = async (ayah: string, translation: string): Promise<string> => {
  const data = await postApi<{ text: string }>('/api/verse-insight', { ayah, translation });
  return data.text;
};

export const getBookChapterInsight = async (
  bookTitle: string,
  chapterTitle: string,
  content: string
): Promise<string> => {
  const data = await postApi<{ text: string }>('/api/book-chapter-insight', {
    bookTitle,
    chapterTitle,
    content,
  });
  return data.text;
};

export const getDailyInspiration = async () => {
  return postApi<{
    source: string;
    arabic: string;
    translation: string;
    reflection: string;
    theme: string;
  }>('/api/daily-inspiration');
};

export const AUTHENTIC_HADEETH_FALLBACKS = [
  {
    arabic: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
    translation: "Actions are judged according to intentions, and every person will get what was intended.",
    narrator: "Narrated 'Umar bin Al-Khattab (May Allah be pleased with him)",
    book: "Sahih al-Bukhari 1 & Sahih Muslim 1907",
    explanation: "Sincerity (Ikhlas) is the foundation of every worship and noble deed. Aligning your internal purpose with pleasing Allah transforms daily routines into acts of devotion.",
    grade: "Sahih (Authentic)",
    topic: "Sincerity & Intention"
  },
  {
    arabic: "لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
    translation: "None of you truly believes until he loves for his brother what he loves for himself.",
    narrator: "Narrated Anas bin Malik (May Allah be pleased with him)",
    book: "Sahih al-Bukhari 13 & Sahih Muslim 45",
    explanation: "True faith inspires empathy and selflessness. Wishing happiness, guidance, and success for others elevates our spiritual character.",
    grade: "Sahih (Authentic)",
    topic: "Brotherhood & Empathy"
  },
  {
    arabic: "إِنَّ اللَّهَ رَفِيقٌ يُحِبُّ الرِّفْقَ، وَيُعْطِي عَلَى الرِّفْقِ مَا لاَ يُعْطِي عَلَى الْعُنْفِ",
    translation: "Verily, Allah is Gentle and loves gentleness. He grants for gentleness what He does not grant for harshness.",
    narrator: "Narrated 'Aishah (May Allah be pleased with her)",
    book: "Sahih Muslim 2593",
    explanation: "Gentleness in speech and actions diffuses conflict and brings beauty to human relations. Harshness rarely achieves positive change.",
    grade: "Sahih (Authentic)",
    topic: "Gentleness & Kindness"
  },
  {
    arabic: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
    translation: "Whoever believes in Allah and the Last Day, let him speak good or remain silent.",
    narrator: "Narrated Abu Hurairah (May Allah be pleased with him)",
    book: "Sahih al-Bukhari 6018 & Sahih Muslim 47",
    explanation: "Guard your tongue. Speech carries weight; ensuring words are truthful, comforting, and helpful earns Divine favor, while restraint prevents regret.",
    grade: "Sahih (Authentic)",
    topic: "Speech & Mindfulness"
  },
  {
    arabic: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ",
    translation: "Seeking knowledge is an obligation upon every Muslim.",
    narrator: "Narrated Anas bin Malik (May Allah be pleased with him)",
    book: "Sunan Ibn Majah 224",
    explanation: "Continuous learning—both spiritual understanding and beneficial worldly knowledge—is an essential lifelong duty in Islam.",
    grade: "Sahih (Authentic)",
    topic: "Knowledge & Growth"
  },
  {
    arabic: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلاَّ عِزًّا",
    translation: "Charity does not decrease wealth, and Allah increases the honor of a person who forgives.",
    narrator: "Narrated Abu Hurairah (May Allah be pleased with him)",
    book: "Sahih Muslim 2588",
    explanation: "Giving in charity brings barakah (blessing) to wealth. Likewise, pardoning others brings true dignity and peace of mind.",
    grade: "Sahih (Authentic)",
    topic: "Charity & Forgiveness"
  },
  {
    arabic: "الدِّينُ النَّصِيحَةُ",
    translation: "Religion is sincerity (good counsel and loyalty).",
    narrator: "Narrated Tamim ad-Dari (May Allah be pleased with him)",
    book: "Sahih Muslim 55",
    explanation: "Faith permeates all facets of life through honest devotion to Allah, following the Sunnah, and giving sincere advice and care to fellow humans.",
    grade: "Sahih (Authentic)",
    topic: "Sincerity & Counsel"
  }
];

export const getDailyHadeeth = async () => {
  return postApi<{
    arabic: string;
    translation: string;
    narrator: string;
    book: string;
    explanation: string;
    grade: string;
    topic: string;
  }>('/api/daily-hadeeth');
};

export const DAILY_DHIKR_FALLBACKS = [
  {
    id: "dhikr-1",
    category: "Morning" as const,
    arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
    transliteration: "Asbahna wa-asbahal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la shareeka lah",
    translation: "We have reached the morning and at this time all sovereignty belongs to Allah, praise be to Allah. None has the right to be worshipped except Allah alone.",
    repeatCount: 1,
    virtue: "Affirms Tawheed (Oneness of Allah) and express gratitude at the dawn of a new day.",
    source: "Sahih Muslim 2723"
  },
  {
    id: "dhikr-2",
    category: "Morning" as const,
    arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    transliteration: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Aleem",
    translation: "In the Name of Allah, with Whose Name nothing on earth or in heaven can cause harm, and He is the All-Hearing, All-Knowing.",
    repeatCount: 3,
    virtue: "Recited 3 times every morning and evening; guarantees divine protection from all unexpected harm.",
    source: "Sunan Abi Dawud 5088 & Sunan at-Tirmidhi 3388"
  },
  {
    id: "dhikr-3",
    category: "General" as const,
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
    transliteration: "SubhanAllahi wa bihamdihi, SubhanAllahil-'Adheem",
    translation: "Glory be to Allah and His is the praise, Glory be to Allah the Magnificent.",
    repeatCount: 100,
    virtue: "Sins are forgiven even if they are like the foam of the sea.",
    source: "Sahih al-Bukhari 6405 & Sahih Muslim 2691"
  },
  {
    id: "dhikr-4",
    category: "Evening" as const,
    arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
    transliteration: "Amsayna wa-amsal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la shareeka lah",
    translation: "We have reached the evening and at this time all sovereignty belongs to Allah, praise be to Allah. None has the right to be worshipped except Allah alone.",
    repeatCount: 1,
    virtue: "Recited in the evening to surrender the day to Allah and acknowledge His sovereignty.",
    source: "Sahih Muslim 2723"
  },
  {
    id: "dhikr-5",
    category: "General" as const,
    arabic: "لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ",
    transliteration: "La hawla wa la quwwata illa billah",
    translation: "There is no might nor power except with Allah.",
    repeatCount: 10,
    virtue: "A treasure from the treasures of Paradise; a remedy for anxiety and helplessness.",
    source: "Sahih al-Bukhari 4205 & Sahih Muslim 2704"
  }
];

export const getDailyDhikr = async () => {
  return postApi<{
    id: string;
    category: 'Morning' | 'Evening' | 'Anytime' | 'Post-Prayer' | 'General';
    arabic: string;
    transliteration: string;
    translation: string;
    repeatCount: number;
    virtue: string;
    source: string;
  }>('/api/daily-dhikr');
};
