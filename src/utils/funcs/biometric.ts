import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';

export const BIOMETRIC_SERVER = 'com.proactiveequities.auth';
export const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';

export async function clearBiometricCredentials() {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(BIOMETRIC_ENABLED_KEY);
    }

    if (!Capacitor.isNativePlatform()) return;

    try {
        await NativeBiometric.deleteCredentials({
            server: BIOMETRIC_SERVER,
        });
    } catch {
        // اگر قبلاً اطلاعاتی ذخیره نشده بود خطا را نادیده بگیر
    }
}
