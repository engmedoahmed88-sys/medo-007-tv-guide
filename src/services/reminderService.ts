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
      lightColor: '#FBBF24',
      sound: 'default',
    });
  }
}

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
 * Schedules DUAL App Notifications:
 * 1) 15 minutes before the movie starts
 * 2) Exactly when the movie starts ("Starts Now!")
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
  const preTriggerDate = new Date(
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
  let startNotificationId: string | undefined;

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
    const channelId = Platform.OS === 'android' ? 'movie-reminders' : undefined;

    // 1) Pre-alert: 15 minutes before start (if still in the future)
    if (preTriggerDate.getTime() > now.getTime() + 5000) {
      notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰ بعد ${REMIND_MINUTES_BEFORE} دقيقة على ${channel.name}`,
          body: `${show.title} هيبدأ بعد ربع ساعة!`,
          sound: true,
          data: { showtimeId: show.id, channelId: channel.id, phase: 'pre' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: preTriggerDate,
          channelId,
        },
      });
    }

    // 2) Exact start-time alert
    startNotificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `🎬 يبدأ الآن على ${channel.name}`,
        body: `${show.title} بدأ العرض الآن — مشاهدة ممتعة!`,
        sound: true,
        data: { showtimeId: show.id, channelId: channel.id, phase: 'start' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: startDate,
        channelId,
      },
    });
  }

  const reminder: SavedReminder = {
    showtimeId: show.id,
    movieTitle: show.title,
    channelName: channel.name,
    startTime: show.startTime,
    notificationId,
    startNotificationId,
    remindMinutesBefore: REMIND_MINUTES_BEFORE,
  };

  const current = await loadSavedReminders();
  current[show.id] = reminder;
  await persistReminders(current);

  return {
    ok: true,
    reminder,
    message: `تم ضبط تنبيهين لـ ${show.title} على ${channel.name}: قبل العرض بـ 15 دقيقة وعند بداية الفيلم بالظبط!`,
  };
}

export async function cancelMovieReminder(showtimeId: string): Promise<void> {
  const current = await loadSavedReminders();
  const existing = current[showtimeId];
  if (!existing) return;

  if (Platform.OS !== 'web') {
    if (existing.notificationId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(existing.notificationId);
      } catch {
        // ignore
      }
    }
    if (existing.startNotificationId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(
          existing.startNotificationId
        );
      } catch {
        // ignore
      }
    }
  }

  delete current[showtimeId];
  await persistReminders(current);
}
