
export interface PrayerTimes {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
}

export interface BookmarkedAyah extends Ayah {
  surahNumber: number;
  surahName: string;
  audio: string;
  dateSaved: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Hadeeth {
  id?: string;
  arabic: string;
  translation: string;
  narrator: string;
  book: string;
  explanation: string;
  grade: string;
  topic: string;
}

export type View = 'home' | 'quran' | 'tasbih' | 'scholar' | 'library' | 'duas' | 'qibla' | 'settings';

export type ThemeMode = 'light' | 'night';

export interface DailyDhikrItem {
  id: string;
  category: 'Morning' | 'Evening' | 'General';
  arabic: string;
  transliteration: string;
  translation: string;
  repeatCount: number;
  virtue: string;
  source: string;
}
