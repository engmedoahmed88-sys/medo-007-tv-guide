export type CategoryId = 'movies' | 'kids' | 'documentaries';

export type NetworkId = 'all' | 'bein' | 'osn' | 'rotana' | 'mbc' | 'kids' | 'docs';

export type DataConfidence = 'confirmed-live' | 'hybrid-epg' | 'estimated-demo';

export interface BrandTheme {
  id: NetworkId;
  name: string;
  arabicName: string;
  tagline: string;
  primary: string;
  secondary: string;
  onPrimary: string;
  background: string;
  surface: string;
  surfaceBorder: string;
  heroGradient: [string, string, string];
  badgeBg: string;
  pillText: string;
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  arabicName: string;
  icon: string;
  accentColor: string;
  description: string;
}

export interface Channel {
  id: string;
  name: string;
  shortName: string;
  network: Exclude<NetworkId, 'all'>;
  category: CategoryId;
  subCategory: string;
  accentColor: string;
  brandBg: string;
  brandText: string;
  epgId: string;
  elCinemaId?: string;
  xmltvIds?: string[];
}

export interface MovieShowtime {
  id: string;
  channelId: string;
  category: CategoryId;
  title: string;
  arabicTitle?: string;
  year: number;
  genre: string[];
  rating: number;
  ageRating: string;
  durationMinutes: number;
  startTime: string; // ISO string
  endTime: string; // ISO string
  synopsis: string;
  posterColor: string;
  posterAccent: string;
  posterUrl?: string;
  cast: string[];
  director: string;
  isPremiere?: boolean;
  isRepeat?: boolean;
  episodeLabel?: string; // e.g., "S1 • E12" for series/kids/docs
  source?: 'elcinema-live' | 'curated-epg';
}

export interface SchedulePayload {
  showtimes: MovieShowtime[];
  confidence: DataConfidence;
  lastUpdated: string; // ISO string
  liveMatchedCount: number;
}

export interface SavedReminder {
  showtimeId: string;
  movieTitle: string;
  channelName: string;
  startTime: string;
  notificationId?: string;
  startNotificationId?: string;
  calendarEventId?: string;
  exportedIcs?: boolean;
  remindMinutesBefore: number;
}
