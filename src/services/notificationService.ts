import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export type RideAlertEvent = 'DRIVER_NEAR' | 'PASS_EXPIRING' | 'UTR_APPROVED';

export interface RideAlertPayload {
  event: RideAlertEvent;
  title: string;
  body: string;
  recipientPhone?: string;
  recipientEmail?: string;
  metadata?: Record<string, string | number | boolean>;
}

export async function triggerRideAlert(payload: RideAlertPayload): Promise<{
  deliveredVia: 'edge' | 'browser' | 'noop';
}> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.functions.invoke('send-ride-alert', {
        body: payload,
      });
      if (!error) {
        return { deliveredVia: 'edge' };
      }
    } catch (error) {
      console.warn('Edge ride alert fallback to browser notification:', error);
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'granted') {
        new Notification(payload.title, {
          body: payload.body,
          icon: '/buggyride-icon.svg',
        });
        return { deliveredVia: 'browser' };
      }
    } catch {
      // Ignore browser notification restrictions
    }
  }

  return { deliveredVia: 'noop' };
}
