import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import { CategoryId, MovieShowtime } from '../types/schedule';

const KEYS = {
  CATEGORIES: '@movies_guide_enabled_categories_v1',
  FAVORITES: '@movies_guide_favorite_channels_v1',
  THEME_MODE: '@movies_guide_light_mode_v1',
  LANG: '@movies_guide_lang_v1',
  WATCHLIST: '@movies_guide_watchlist_v1',
  RECENTLY_VIEWED: '@movies_guide_recently_viewed_v1',
  LIVE_ONLY: '@movies_guide_live_only_v1',
};

const MAX_RECENT = 10;

export function useUserPreferences() {
  const [lang, setLang] = useState<AppLanguage>('ar');
  const [isLightMode, setIsLightMode] = useState(true);
  const [enabledCategories, setEnabledCategories] = useState<CategoryId[]>([
    'movies',
    'kids',
    'documentaries',
  ]);
  const [favoriteChannelIds, setFavoriteChannelIds] = useState<string[]>([]);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [liveOnly, setLiveOnly] = useState<boolean>(false);

  const isRTL = lang === 'ar';

  // Sync HTML document direction on Web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    }
  }, [isRTL, lang]);

  // Hydrate all saved preferences once on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [cats, favs, mode, savedLang, wl, recent, savedLiveOnly] = await Promise.all([
          AsyncStorage.getItem(KEYS.CATEGORIES),
          AsyncStorage.getItem(KEYS.FAVORITES),
          AsyncStorage.getItem(KEYS.THEME_MODE),
          AsyncStorage.getItem(KEYS.LANG),
          AsyncStorage.getItem(KEYS.WATCHLIST),
          AsyncStorage.getItem(KEYS.RECENTLY_VIEWED),
          AsyncStorage.getItem(KEYS.LIVE_ONLY),
        ]);
        if (!mounted) return;

        if (cats) {
          const p = JSON.parse(cats) as CategoryId[];
          if (Array.isArray(p) && p.length > 0) setEnabledCategories(p);
        }
        if (favs) {
          const p = JSON.parse(favs) as string[];
          if (Array.isArray(p)) setFavoriteChannelIds(p);
        }
        if (wl) {
          const p = JSON.parse(wl) as string[];
          if (Array.isArray(p)) setWatchlistIds(p);
        }
        if (recent) {
          const p = JSON.parse(recent) as string[];
          if (Array.isArray(p)) setRecentlyViewedIds(p);
        }
        if (mode === 'dark') setIsLightMode(false);
        else if (mode === 'light') setIsLightMode(true);
        if (savedLang === 'ar' || savedLang === 'en') setLang(savedLang);
        if (savedLiveOnly === '1') setLiveOnly(true);
      } catch {
        // ignore corrupted storage
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next: AppLanguage = prev === 'ar' ? 'en' : 'ar';
      AsyncStorage.setItem(KEYS.LANG, next);
      return next;
    });
  }, []);

  const toggleLightMode = useCallback(() => {
    setIsLightMode((prev) => {
      const next = !prev;
      AsyncStorage.setItem(KEYS.THEME_MODE, next ? 'light' : 'dark');
      return next;
    });
  }, []);

  const toggleLiveOnly = useCallback(() => {
    setLiveOnly((prev) => {
      const next = !prev;
      AsyncStorage.setItem(KEYS.LIVE_ONLY, next ? '1' : '0');
      return next;
    });
  }, []);

  const toggleFavoriteChannel = useCallback((channelId: string) => {
    setFavoriteChannelIds((prev) => {
      const exists = prev.includes(channelId);
      const next = exists
        ? prev.filter((id) => id !== channelId)
        : [...prev, channelId];
      AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleWatchlist = useCallback((show: MovieShowtime) => {
    setWatchlistIds((prev) => {
      const exists = prev.includes(show.id);
      const next = exists
        ? prev.filter((id) => id !== show.id)
        : [show.id, ...prev];
      AsyncStorage.setItem(KEYS.WATCHLIST, JSON.stringify(next));
      return next;
    });
  }, []);

  const recordRecentlyViewed = useCallback((show: MovieShowtime) => {
    setRecentlyViewedIds((prev) => {
      const next = [show.id, ...prev.filter((id) => id !== show.id)].slice(
        0,
        MAX_RECENT
      );
      AsyncStorage.setItem(KEYS.RECENTLY_VIEWED, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleEnabledCategory = useCallback(
    (cat: CategoryId) => {
      const t = TRANSLATIONS[lang];
      setEnabledCategories((prev) => {
        const exists = prev.includes(cat);
        if (exists && prev.length === 1) {
          Alert.alert(t.alertNotice, t.keepOneCategoryAlert);
          return prev;
        }
        const next = exists ? prev.filter((c) => c !== cat) : [...prev, cat];
        AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(next));
        return next;
      });
    },
    [lang]
  );

  return {
    lang,
    isRTL,
    isLightMode,
    enabledCategories,
    favoriteChannelIds,
    watchlistIds,
    recentlyViewedIds,
    liveOnly,
    toggleLanguage,
    toggleLightMode,
    toggleLiveOnly,
    toggleFavoriteChannel,
    toggleWatchlist,
    recordRecentlyViewed,
    toggleEnabledCategory,
  };
}
