import { Platform } from 'react-native';
import { getActiveChild, getSupabaseClient } from '../platform/supabase-client';
import { StorageService } from '../../services/storage';

// Lazy loader seguro para expo-notifications (evita error en Expo Go en SDK 53+)
let _notificationsModule: typeof import('expo-notifications') | null = null;
let _isInitialized = false;

export function getNotifications() {
  if (_isInitialized) return _notificationsModule;
  _isInitialized = true;

  if (Platform.OS === 'web') return null;

  try {
    // require dinámico
    _notificationsModule = require('expo-notifications');
    if (_notificationsModule && typeof _notificationsModule.setNotificationHandler === 'function') {
      _notificationsModule.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
          priority: _notificationsModule?.AndroidNotificationPriority?.HIGH,
        }),
      });
    }
  } catch (err) {
    // Si falla o está en Expo Go, opera en modo de gracia sin romper la app
    _notificationsModule = null;
  }

  return _notificationsModule;
}

export interface SilentHoursConfig {
  startHour: number; // 0-23 (ej: 21 para 9:00 PM)
  startMinute: number; // 0-59
  endHour: number; // 0-23 (ej: 7 para 7:00 AM)
  endMinute: number; // 0-59
  formattedString: string; // ej: "De 9:00 p. m. a 7:00 a. m."
}

export interface ReminderPreferences {
  remindVaccines: boolean;
  remindCheckups: boolean;
  remindGrowth: boolean;
  silentHours: SilentHoursConfig;
}

export const DEFAULT_SILENT_HOURS: SilentHoursConfig = {
  startHour: 21,
  startMinute: 0,
  endHour: 7,
  endMinute: 0,
  formattedString: 'De 9:00 p. m. a 7:00 a. m.',
};

export const DEFAULT_REMINDER_PREFS: ReminderPreferences = {
  remindVaccines: true,
  remindCheckups: true,
  remindGrowth: true,
  silentHours: DEFAULT_SILENT_HOURS,
};

/**
 * Solicita permisos para notificaciones locales
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const Notifications = getNotifications();
  if (!Notifications || typeof Notifications.getPermissionsAsync !== 'function') {
    return false;
  }

  try {
    const permResult = await Notifications.getPermissionsAsync();
    const existingStatus = permResult?.status;
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted' && typeof Notifications.requestPermissionsAsync === 'function') {
      const reqResult = await Notifications.requestPermissionsAsync();
      finalStatus = reqResult?.status;
    }

    if (Platform.OS === 'android' && typeof Notifications.setNotificationChannelAsync === 'function') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Recordatorios Creciendo',
        importance: Notifications.AndroidImportance?.HIGH || 4,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#38BDF8',
      });
    }

    return finalStatus === 'granted';
  } catch {
    return false;
  }
}

/**
 * Formatea un rango de horas a texto legible en español
 */
export function formatSilentHoursRange(startH: number, startM: number, endH: number, endM: number): string {
  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'p. m.' : 'a. m.';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const displayM = m > 0 ? `:${m.toString().padStart(2, '0')}` : ':00';
    return `${displayH}${displayM} ${period}`;
  };

  return `De ${formatTime(startH, startM)} a ${formatTime(endH, endM)}`;
}

/**
 * Ajusta la fecha de entrega de la notificación para que nunca caiga dentro del horario silencioso
 */
export function adjustDateForSilentHours(targetDate: Date, silentHours: SilentHoursConfig): Date {
  const adjusted = new Date(targetDate.getTime());
  const hours = adjusted.getHours();
  const minutes = adjusted.getMinutes();

  const currentMinutes = hours * 60 + minutes;
  const startMinutes = silentHours.startHour * 60 + silentHours.startMinute;
  const endMinutes = silentHours.endHour * 60 + silentHours.endMinute;

  let isSilent = false;
  if (startMinutes > endMinutes) {
    // Horario nocturno cruza medianoche (ej. 21:00 a 07:00)
    isSilent = currentMinutes >= startMinutes || currentMinutes < endMinutes;
  } else {
    // Horario diurno sin cruzar medianoche
    isSilent = currentMinutes >= startMinutes && currentMinutes < endMinutes;
  }

  if (isSilent) {
    // Mover la notificación a la hora de fin del horario silencioso (más 30 minutos de gracia)
    adjusted.setHours(silentHours.endHour, silentHours.endMinute + 30, 0, 0);
    if (adjusted.getTime() < targetDate.getTime()) {
      adjusted.setDate(adjusted.getDate() + 1);
    }
  }

  return adjusted;
}

/**
 * Carga las preferencias de recordatorios guardadas para un usuario/menor
 */
export async function loadReminderPreferences(childId?: string): Promise<ReminderPreferences> {
  try {
    const key = childId ? `reminder_prefs_${childId}` : 'reminder_prefs_global';
    const saved = await StorageService.getItem<ReminderPreferences>(key);
    if (saved) {
      return {
        ...DEFAULT_REMINDER_PREFS,
        ...saved,
        silentHours: {
          ...DEFAULT_SILENT_HOURS,
          ...(saved.silentHours || {}),
        },
      };
    }
  } catch {}
  return DEFAULT_REMINDER_PREFS;
}

/**
 * Guarda las preferencias de recordatorios
 */
export async function saveReminderPreferences(
  prefs: ReminderPreferences,
  childId?: string
): Promise<void> {
  try {
    const key = childId ? `reminder_prefs_${childId}` : 'reminder_prefs_global';
    await StorageService.setItem(key, prefs);
  } catch (err) {
    console.warn('[saveReminderPreferences] Error:', err);
  }
}

/**
 * Sincroniza y programa todas las notificaciones push para el menor según las reglas de negocio
 */
// Automatic reminders are retired until backed by a synchronized, authorized contract.
// Keep the old entry point harmless for restored screens and older callers.
export async function syncChildReminders(
  _childId: string, _childName: string, _prefs?: ReminderPreferences,
): Promise<{ scheduledCount: number }> {
  return { scheduledCount: 0 };
}

export interface ScheduleCheckupReminderParams {
  childId: string;
  childName: string;
  checkupTitle: string;
  targetDate: Date;
  daysBefore?: number;
}

/**
 * Programa una notificación push local en el dispositivo para el próximo control médico
 */
type ReminderScope = { guardianId: string; careSpaceId: string; childId: string };
function reminderScope(childId: string): ReminderScope | null {
  const guardianId = getSupabaseClient().getSession()?.guardianId;
  const active = getActiveChild();
  return guardianId && active?.childId === childId && active.careSpaceId
    ? { guardianId, careSpaceId: active.careSpaceId, childId } : null;
}
function sameScope(left: ReminderScope, right: Partial<ReminderScope> | null | undefined) {
  return !!right && left.guardianId === right.guardianId && left.careSpaceId === right.careSpaceId && left.childId === right.childId;
}
function scopeCurrent(scope: ReminderScope) { return sameScope(scope, reminderScope(scope.childId)); }

async function confirmedCheckupReminders(childId: string) {
  const scope = reminderScope(childId);
  const notifications = getNotifications();
  if (!scope || !notifications) return [];
  const permission = await notifications.getPermissionsAsync();
  if (!scopeCurrent(scope) || permission.status !== 'granted') return [];
  const scheduled = await notifications.getAllScheduledNotificationsAsync();
  if (!scopeCurrent(scope)) return [];
  return scheduled.filter(item => {
    const data = item.content.data;
    return !!data && sameScope(scope, data) && data.type === 'checkup_upcoming' &&
      typeof data.scheduledDate === 'string' && new Date(data.scheduledDate).getTime() > Date.now() &&
      typeof data.targetDate === 'string' && new Date(data.targetDate).getTime() > Date.now();
  });
}

export async function scheduleCheckupReminder(params: ScheduleCheckupReminderParams): Promise<{
  success: boolean; scheduledDate?: Date; notificationId?: string; error?: string;
}> {
  const scope = reminderScope(params.childId);
  const notifications = getNotifications();
  if (!scope || !notifications) return { success: false, error: 'Selecciona un niño con una sesión activa.' };
  let createdId: string | undefined;
  try {
    if (!await requestNotificationPermissions()) return { success: false, error: 'Activa las notificaciones en los ajustes del teléfono.' };
    if (!scopeCurrent(scope)) throw Error('Scope changed');
    const prefs = await loadReminderPreferences(params.childId);
    if (!scopeCurrent(scope)) throw Error('Scope changed');
    const now = Date.now();
    const targetTime = params.targetDate.getTime();
    if (!Number.isFinite(targetTime) || targetTime <= now) return { success: false, error: 'Elige un control con fecha futura.' };
    const daysBefore = params.daysBefore ?? 1;
    if (!Number.isInteger(daysBefore) || daysBefore < 0) return { success: false, error: 'El plazo del aviso no es válido.' };
    let reminderDate = new Date(targetTime - daysBefore * 86400000);
    reminderDate.setHours(9, 0, 0, 0);
    if (reminderDate.getTime() <= now) reminderDate = new Date(targetTime - now > 3 * 3600000 ? targetTime - 2 * 3600000 : now + 60000);
    const finalDate = adjustDateForSilentHours(reminderDate, prefs.silentHours);
    if (finalDate.getTime() <= now || finalDate.getTime() >= targetTime) return { success: false, error: 'No queda un horario de aviso anterior al control.' };
    const previous = await confirmedCheckupReminders(params.childId);
    if (!scopeCurrent(scope)) throw Error('Scope changed');
    const notificationId = await notifications.scheduleNotificationAsync({
      content: {
        title: 'Creciendo · Recordatorio',
        body: 'Tienes un control próximo. Abre Creciendo para consultar los detalles.',
        data: { ...scope, type: 'checkup_upcoming', scheduledDate: finalDate.toISOString(), targetDate: params.targetDate.toISOString() },
        sound: true,
      },
      trigger: { type: notifications.SchedulableTriggerInputTypes.DATE, date: finalDate },
    });
    if (typeof notificationId !== 'string' || !notificationId) throw Error('Invalid native receipt');
    createdId = notificationId;
    if (!scopeCurrent(scope)) throw Error('Scope changed');
    const confirmed = await confirmedCheckupReminders(params.childId);
    if (!scopeCurrent(scope) || !confirmed.some(item => item.identifier === notificationId)) throw Error('Missing native receipt');
    // Preserve the previous reminder if scheduling fails; replace it only after confirmation.
    for (const item of previous) {
      if (!scopeCurrent(scope)) throw Error('Scope changed');
      if (item.identifier !== notificationId) await notifications.cancelScheduledNotificationAsync(item.identifier);
    }
    if (!scopeCurrent(scope)) throw Error('Scope changed');
    return { success: true, scheduledDate: finalDate, notificationId };
  } catch {
    if (createdId) await notifications.cancelScheduledNotificationAsync(createdId).catch(() => undefined);
    return { success: false, error: 'No se pudo confirmar el aviso. Revisa la sesión y los permisos e inténtalo de nuevo.' };
  }
}

export async function isCheckupReminderActive(childId: string): Promise<boolean> {
  try { return (await confirmedCheckupReminders(childId)).length > 0; } catch { return false; }
}

export interface ActiveNotificationItem {
  id: string;
  type: 'vaccine' | 'checkup' | 'growth' | 'system';
  title: string;
  body: string;
  targetDate?: string;
  badge: string;
}

/**
 * Emite una notificación push de prueba inmediata al dispositivo para verificar que las alertas funcionen
 */
export async function sendTestPushNotification(_childName = 'tu bebé'): Promise<{ success: boolean; error?: string }> {
  if (Platform.OS === 'web') {
    return { success: false, error: 'Notificaciones no disponibles en navegador web.' };
  }

  const Notifications = getNotifications();
  if (!Notifications || typeof Notifications.scheduleNotificationAsync !== 'function') {
    return { success: false, error: 'Módulo de notificaciones no disponible.' };
  }

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return { success: false, error: 'Permisos de notificación no habilitados en tu dispositivo.' };
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔔 Creciendo: Notificación de prueba',
        body: 'Esta es una notificación de prueba de Creciendo.',
        data: { type: 'test' },
        sound: true,
      },
      trigger: null,
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error al emitir la notificación.' };
  }
}

/**
 * Obtiene las alertas y recordatorios push configurados para el menor activo
 */
export async function getActiveChildNotifications(childId: string, _childName: string): Promise<ActiveNotificationItem[]> {
  const scheduled = await confirmedCheckupReminders(childId);
  return scheduled.map(item => {
    const date = String(item.content.data?.scheduledDate);
    return { id: item.identifier, type: 'checkup', title: 'Recordatorio de control',
      body: `Aviso programado en este dispositivo: ${new Date(date).toLocaleString('es-CO')}.`,
      targetDate: date, badge: 'Control' };
  });
}
