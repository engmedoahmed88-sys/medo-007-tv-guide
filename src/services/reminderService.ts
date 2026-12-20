import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Channel, MovieShowtime, SavedReminder } from '../types/schedule';

const STORAGE_KEY = '@movies_guide_reminders_v1';
export const REMIND_MINUTES_BEFORE = 15;

// Configure how notifications appear when app is in foreground (Android/iOS)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function ensureNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('movie-reminders', {
      name: 'تذكيرات الأفلام',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#E50914',
      sound: 'default',
    });
  }
}

/**
 * Loads saved reminders and automatically prunes expired showtimes
 * whose start time passed more than 3 hours ago.
 */
export async function loadSavedReminders(): Promise<Record<string, SavedReminder>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SavedReminder>;
    const cutoffMs = Date.now() - 3 * 60 * 60 * 1000;

    let pruned = false;
    const active: Record<string, SavedReminder> = {};
    for (const [id, rem] of Object.entries(parsed)) {
      if (new Date(rem.startTime).getTime() >= cutoffMs) {
        active[id] = rem;
      } else {
        pruned = true;
      }
    }

    if (pruned) {
      await persistReminders(active);
    }
    return active;
  } catch {
    return {};
  }
}

async function persistReminders(map: Record<string, SavedReminder>): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

/**
 * Schedules a pure In-App & Local App Notification 15 minutes before the show starts.
 * Does NOT touch the device Calendar.
 */
export async function scheduleMovieReminder(
  show: MovieShowtime,
  channel: Channel
): Promise<{
  ok: boolean;
  reminder?: SavedReminder;
  message: string;
}> {
  const startDate = new Date(show.startTime);
  const triggerDate = new Date(
    startDate.getTime() - REMIND_MINUTES_BEFORE * 60 * 1000
  );
  const now = new Date();

  if (startDate.getTime() <= now.getTime()) {
    return {
      ok: false,
      message: 'العرض بدأ بالفعل، لا يمكن ضبط تذكير قبل الموعد.',
    };
  }

  let notificationId: string | undefined;

  if (Platform.OS !== 'web') {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return {
        ok: false,
        message: 'يرجى تفعيل صلاحية الإشعارات للتطبيق من إعدادات الهاتف.',
      };
    }

    await ensureNotificationChannel();
    const effectiveTrigger =
      triggerDate.getTime() > now.getTime()
        ? triggerDate
        : new Date(now.getTime() + 5000);

    notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `🎬 بعد ${REMIND_MINUTES_BEFORE} دقيقة على ${channel.name}`,
        body: `${show.title} هيبدأ قريباً!`,
        sound: true,
        data: { showtimeId: show.id, channelId: channel.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: effectiveTrigger,
        channelId: Platform.OS === 'android' ? 'movie-reminders' : undefined,
      },
    });
  }

  const reminder: SavedReminder = {
    showtimeId: show.id,
    movieTitle: show.title,
    channelName: channel.name,
    startTime: show.startTime,
    notificationId,
    remindMinutesBefore: REMIND_MINUTES_BEFORE,
  };

  const current = await loadSavedReminders();
  current[show.id] = reminder;
  await persistReminders(current);

  return {
    ok: true,
    reminder,
    message: `سيصلك إشعار من التطبيق قبل ${show.title} بـ ${REMIND_MINUTES_BEFORE} دقيقة على ${channel.name}.`,
  };
}

export async function cancelMovieReminder(showtimeId: string): Promise<void> {
  const current = await loadSavedReminders();
  const existing = current[showtimeId];
  if (!existing) return;

  if (existing.notificationId && Platform.OS !== 'web') {
    try {
      await Notifications.cancelScheduledNotificationAsync(existing.notificationId);
    } catch {
      // Ignore if already fired or cancelled
    }
  }

  delete current[showtimeId];
  await persistReminders(current);
}
