import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

const PERM_PROMPTED_KEY = '@movies_guide_perm_prompted_v1';

/**
 * Proactively requests Android 13+ POST_NOTIFICATIONS permission on first launch
 * so 15-minute movie reminders work smoothly with zero friction or conflicts.
 */
export async function ensureStartupPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return true;

  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;

    const alreadyPrompted = await AsyncStorage.getItem(PERM_PROMPTED_KEY);
    if (!alreadyPrompted) {
      await AsyncStorage.setItem(PERM_PROMPTED_KEY, '1');
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    }
    return false;
  } catch {
    return false;
  }
}

export function openAppPermissionSettings(): void {
  if (Platform.OS !== 'web') {
    Linking.openSettings().catch(() => {});
  }
}
