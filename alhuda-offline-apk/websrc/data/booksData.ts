export interface BookChapter {
  id: string;
  chapterNumber: number;
  title: string;
  arabicTitle?: string;
  summary: string;
  contentArabic?: string;
  contentTranslation: string;
  keyTakeaway: string;
}

export interface IslamicBook {
  id: string;
  title: string;
  arabicTitle: string;
  author: string;
  authorYear: string;
  category: 'Hadith & Character' | 'Adhkar & Supplications' | 'Seerah & Biography' | 'Ethics & Manners' | 'Fundamentals & Creed';
  coverGradient: string;
  coverImage?: string;
  icon: string;
  description: string;
  totalChapters: number;
  rating: string;
  chapters: BookChapter[];
}

export const ISLAMIC_BOOKS_DATA: IslamicBook[] = [
  {
    id: 'book-riyad-salihin',
    title: 'Riyad as-Salihin (Meadows of the Righteous)',
    arabicTitle: 'رِيَاضُ الصَّالِحِينَ',
    author: 'Imam Yahya ibn Sharaf An-Nawawi',
    authorYear: '631–676 AH / 1233–1277 CE',
    category: 'Hadith & Character',
    coverGradient: 'from-emerald-800 via-teal-900 to-emerald-950',
    coverImage: '/src/assets/images/islamic_manuscript_cover_1786192966198.jpg',
    icon: 'fa-seedling',
    description: 'A fundamental collection of prophetic traditions covering all aspects of moral conduct, sincerity, worship, patience, and righteous living.',
    totalChapters: 372,
    rating: '5.0 ★ (Classical Standard)',
    chapters: [
      {
        id: 'rs-ch-1',
        chapterNumber: 1,
        title: 'Sincerity and Pure Intention in All Actions',
        arabicTitle: 'بَابُ الإِخْلاَصِ وَإِحْضَارِ النِّيَّةِ',
        summary: 'Focuses on ensuring all inner motives and outward deeds are performed purely seeking the pleasure of Allah alone.',
        contentArabic: 'وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ حُنَفَاءَ وَيُقِيمُوا الصَّلَاةَ وَيُؤْتُوا الزَّكَاةَ ۚ وَذَٰلِكَ دِينُ الْقَيِّمَةِ',
        contentTranslation: 'Allah Almighty says: "And they were not commanded except to worship Allah, being sincere to Him in religion, inclining to truth, and to establish prayer and to give zakat. And that is the correct religion." (Surah Al-Bayyinah 98:5)',
        keyTakeaway: 'The value and acceptance of every worship, charity, and daily effort depends on the purity of the heart\'s intention.'
      },
      {
        id: 'rs-ch-2',
        chapterNumber: 2,
        title: 'Repentance (Tawbah) & Turning Back to Allah',
        arabicTitle: 'بَابُ التَّوْبَةِ',
        summary: 'Explains the conditions of sincere repentance and Allah\'s endless mercy in forgiving those who return to Him.',
        contentArabic: 'وَتُوبُوا إِلَى اللَّهِ جَمِيعًا أَيُّهَ الْمُؤْمِنُونَ لَعَلَّكُمْ تُفْلِحُونَ',
        contentTranslation: 'Allah Almighty says: "And turn to Allah in repentance, all of you, O believers, so that you may succeed." (Surah An-Nur 24:31)',
        keyTakeaway: 'Repentance requires immediate cessation of sin, genuine remorse, firm resolve not to return to it, and restoring rights to others if wronged.'
      },
      {
        id: 'rs-ch-3',
        chapterNumber: 3,
        title: 'Patience & Perseverance (Sabr)',
        arabicTitle: 'بَابُ الصَّبْرِ',
        summary: 'Detailed guidance on enduring hardships, restraining impulses, and remaining steadfast in obedience.',
        contentArabic: 'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ',
        contentTranslation: 'Allah Almighty says: "Indeed, the patient will be given their reward without account." (Surah Az-Zumar 39:10)',
        keyTakeaway: 'Sabr is not passive resignation; it is active spiritual endurance during tests, obedience, and staying away from prohibition.'
      },
      {
        id: 'rs-ch-4',
        chapterNumber: 4,
        title: 'Truthfulness (Sidq) in Word & Action',
        arabicTitle: 'بَابُ الصِّدْقِ',
        summary: 'The virtue of honesty and how truthfulness guides a servant to righteousness and Paradise.',
        contentArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَكُونُوا مَعَ الصَّادِقِينَ',
        contentTranslation: 'Allah Almighty says: "O you who have believed, fear Allah and be with those who are truthful." (Surah At-Tawbah 9:119)',
        keyTakeaway: 'Truthfulness in speech and intentions leads to righteousness, peace of mind, and divine elevation.'
      }
    ]
  },
  {
    id: 'book-fortress-muslim',
    title: 'Fortress of the Muslim (Hisn al-Muslim)',
    arabicTitle: 'حِصْنُ الْمُسْلِمِ مِن أَمْثَارِ الكِتَابِ وَالسُّنَّةِ',
    author: 'Dr. Sa\'id ibn Ali ibn Wahf Al-Qahtani',
    authorYear: '1371–1439 AH / 1951–2018 CE',
    category: 'Adhkar & Supplications',
    coverGradient: 'from-amber-900 via-stone-900 to-amber-950',
    coverImage: '/src/assets/images/cover_fortress_muslim_1786194255255.jpg',
    icon: 'fa-shield-halved',
    description: 'The most widely published pocket guide of authentic daily remembrances, morning/evening protection, and prayers for every situation.',
    totalChapters: 133,
    rating: '5.0 ★ (Essential Companion)',
    chapters: [
      {
        id: 'hm-ch-1',
        chapterNumber: 1,
        title: 'Remembrances upon Waking Up',
        arabicTitle: 'أَذْكَارُ الاِسْتِيْقَاظِ مِنَ النَّوْمِ',
        summary: 'Supplications expressing gratitude for being granted another day of life after sleep.',
        contentArabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
        contentTranslation: 'All praise is due to Allah Who gave us life after causing us to die (sleep), and unto Him is the final resurrection.',
        keyTakeaway: 'Starting your morning with divine gratitude anchors your heart with peace and spiritual protection for the rest of the day.'
      },
      {
        id: 'hm-ch-2',
        chapterNumber: 2,
        title: 'Morning & Evening Invocations',
        arabicTitle: 'أَذْكَارُ الصَّبَاحِ وَالْمَسَاءِ',
        summary: 'Shielding supplications to be recited every morning after Fajr and evening after Asr/Maghrib.',
        contentArabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
        contentTranslation: 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.',
        keyTakeaway: 'Consistent morning and evening Adhkar build an impenetrable spiritual fortress against harm, anxiety, and whispering.'
      },
      {
        id: 'hm-ch-3',
        chapterNumber: 3,
        title: 'Supplication for Anxiety and Distress',
        arabicTitle: 'الدُّعَاءُ عِنْدَ الْكَرْبِ وَالْهَمِّ',
        summary: 'Prophetic words of comfort when facing immense sorrow, stress, or heavy heart.',
        contentArabic: 'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ',
        contentTranslation: 'O Allah, I am Your servant, son of Your male servant, son of Your female servant. My forelock is in Your hand, Your command over me is forever executed and Your decree over me is just...',
        keyTakeaway: 'Entrusting one\'s burden completely to Allah dissipates anxiety and brings tranquility to the soul.'
      }
    ]
  },
  {
    id: 'book-forty-hadith',
    title: 'An-Nawawi\'s Forty Hadith (Al-Arba\'in)',
    arabicTitle: 'الأَرْبَعُونَ النَّوَوِيَّةُ',
    author: 'Imam Yahya ibn Sharaf An-Nawawi',
    authorYear: '631–676 AH / 1233–1277 CE',
    category: 'Fundamentals & Creed',
    coverGradient: 'from-blue-900 via-indigo-950 to-slate-950',
    coverImage: '/src/assets/images/cover_forty_hadith_1786194270327.jpg',
    icon: 'fa-book-atlas',
    description: 'The premier anthology of 42 fundamental Hadiths that encompass the entirety of Islamic jurisprudence, ethics, and creed.',
    totalChapters: 42,
    rating: '5.0 ★ (Core Syllabus)',
    chapters: [
      {
        id: '40h-ch-1',
        chapterNumber: 1,
        title: 'Hadith 1: Intentions and Sincerity',
        arabicTitle: 'الْحَدِيثُ الأَوَّلُ: إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
        summary: 'The cornerstone Hadith of Islam establishing that all spiritual rewards depend on intention.',
        contentArabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
        contentTranslation: 'Narrated by Umar ibn al-Khattab (RA): The Messenger of Allah ﷺ said: "Actions are according to intentions, and every person will have only what they intended."',
        keyTakeaway: 'Intention transforms mundane daily habits (eating, working, sleeping) into acts of worship when done for Allah.'
      },
      {
        id: '40h-ch-2',
        chapterNumber: 2,
        title: 'Hadith 2: Islam, Iman, Ihsan (The Gabriel Hadith)',
        arabicTitle: 'الْحَدِيثُ الثَّانِي: مَرَاتِبُ الدِّينِ',
        summary: 'The famous narration where Angel Jibreel comes in human form to teach the 3 levels of religion.',
        contentArabic: 'أَنْ تَعْبُدَ اللَّهَ كَأَنَّكَ تَرَاهُ فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ',
        contentTranslation: 'Ihsan (Excellence) is to worship Allah as if you see Him, for if you do not see Him, He surely sees you.',
        keyTakeaway: 'Islam is outward action, Iman is inward conviction, and Ihsan is spiritual perfection with divine awareness.'
      },
      {
        id: '40h-ch-3',
        chapterNumber: 3,
        title: 'Hadith 13: True Love for the Believers',
        arabicTitle: 'الْحَدِيثُ الثَّالِثَ عَشَرَ: كَمَالُ الإِيمَانِ',
        summary: 'A core social ethical commandment for selflessness and empathy toward humanity.',
        contentArabic: 'لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
        contentTranslation: 'None of you truly believes until he loves for his brother (and neighbor) what he loves for himself.',
        keyTakeaway: 'True faith purges envy, jealousy, and egoism, replacing them with genuine goodwill towards all.'
      }
    ]
  },
  {
    id: 'book-sealed-nectar',
    title: 'The Sealed Nectar (Ar-Raheeq Al-Makhtum)',
    arabicTitle: 'الرَّحِيقُ المَخْتُومُ',
    author: 'Sheikh Safiur-Rahman Mubarakpuri',
    authorYear: '1942–2006 CE',
    category: 'Seerah & Biography',
    coverGradient: 'from-amber-800 via-orange-950 to-stone-900',
    coverImage: '/src/assets/images/cover_sealed_nectar_1786194284257.jpg',
    icon: 'fa-feather-pointed',
    description: 'Award-winning masterwork detailing the chronological life, noble manners, and historical impact of Prophet Muhammad ﷺ.',
    totalChapters: 45,
    rating: '4.9 ★ (World Award Winner)',
    chapters: [
      {
        id: 'sn-ch-1',
        chapterNumber: 1,
        title: 'The Dawn of Prophethood & Revelation',
        arabicTitle: 'بِدَايَةُ الْوَحْيِ فِي غَارِ حِرَاءَ',
        summary: 'The solitude of Cave Hira and the first divine message brought by Angel Jibreel.',
        contentArabic: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ۝ خَلَقَ الْإِنسَانَ مِنْ عَلَقٍ',
        contentTranslation: 'Read in the name of your Lord who created! Created man from a clinging clot. Read! And your Lord is the Most Generous...',
        keyTakeaway: 'Islam began with the divine call to read, learn, and seek knowledge under divine guidance.'
      },
      {
        id: 'sn-ch-2',
        chapterNumber: 2,
        title: 'Noble Character and Personal Attributes',
        arabicTitle: 'صِفَاتُ الرَّسُولِ ﷺ وَأَخْلَاقُهُ',
        summary: 'Description of the physical appearance, gentle speech, generosity, and humility of the Prophet ﷺ.',
        contentTranslation: 'He was the most generous of people, the most truthful in speech, the most gentle in disposition, and the most noble in companionship.',
        keyTakeaway: 'The Prophet\'s character was the living Quran in action.'
      }
    ]
  },
  {
    id: 'book-adab-mufrad',
    title: 'Al-Adab Al-Mufrad (Book of Manners)',
    arabicTitle: 'الأَدَبُ الْمُفْرَدُ',
    author: 'Imam Muhammad ibn Ismail Al-Bukhari',
    authorYear: '194–256 AH / 810–870 CE',
    category: 'Ethics & Manners',
    coverGradient: 'from-purple-900 via-slate-900 to-indigo-950',
    coverImage: '/src/assets/images/cover_adab_mufrad_1786194298124.jpg',
    icon: 'fa-hands-holding-child',
    description: 'Imam Al-Bukhari\'s dedicated masterpiece focusing exclusively on etiquette, family duties, kindness to parents, and speech.',
    totalChapters: 644,
    rating: '5.0 ★ (Ethical Guide)',
    chapters: [
      {
        id: 'am-ch-1',
        chapterNumber: 1,
        title: 'Duty & Honor to Parents (Birr al-Walidayn)',
        arabicTitle: 'بِرُّ الْوَالِدَيْنِ',
        summary: 'High station of honoring parents and warning against disobedience or neglect.',
        contentArabic: 'وَبِالْوَالِدَيْنِ إِحْسَانًا',
        contentTranslation: 'Allah Almighty commanded: "And be dutiful and kind to parents." (Surah Al-Isra 17:23)',
        keyTakeaway: 'The pleasure of Allah lies in the pleasure of the parents, and the displeasure of Allah lies in their displeasure.'
      },
      {
        id: 'am-ch-2',
        chapterNumber: 2,
        title: 'Etiquette with Neighbors & Guests',
        arabicTitle: 'حَقُّ الْجَارِ وَإِكْرَامُ الضَّيْفِ',
        summary: 'Principles of neighborly harmony, hospitality, and safeguarding rights.',
        contentTranslation: 'Jibreel kept advising me concerning the neighbor until I thought he would give him a share of inheritance.',
        keyTakeaway: 'Good neighbors build resilient and compassionate communities.'
      }
    ]
  }
];
