import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export interface LiveLocationPoint {
  rideId: string;
  driverId: string;
  lat: number;
  lng: number;
  heading: number;
  speed: number;
  updatedAt: string;
}

export async function broadcastDriverLocation(point: LiveLocationPoint): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  try {
    const channel = supabase.channel(`ride:${point.rideId}`);
    await channel.send({
      type: 'broadcast',
      event: 'location',
      payload: point,
    });
  } catch {
    // Broadcast is best-effort
  }

  if (/^[0-9a-f-]{36}$/i.test(point.rideId)) {
    try {
      await supabase.from('ride_locations').upsert(
        {
          ride_id: point.rideId,
          driver_id: point.driverId,
          lat: point.lat,
          lng: point.lng,
          heading: point.heading,
          speed: point.speed,
          updated_at: point.updatedAt,
        },
        { onConflict: 'ride_id' }
      );
    } catch {
      // Ignore transient network errors during GPS pings
    }
  }
}

export function subscribeToRideLocation(
  rideId: string,
  onLocation: (point: LiveLocationPoint) => void
): () => void {
  if (!isSupabaseConfigured || !supabase || !rideId) {
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel(`ride:${rideId}`)
    .on('broadcast', { event: 'location' }, ({ payload }) => {
      if (payload && typeof payload.lat === 'number' && typeof payload.lng === 'number') {
        onLocation(payload as LiveLocationPoint);
      }
    });

  if (/^[0-9a-f-]{36}$/i.test(rideId)) {
    channel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'ride_locations',
        filter: `ride_id=eq.${rideId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown> | undefined;
        if (row && typeof row.lat === 'number' && typeof row.lng === 'number') {
          onLocation({
            rideId: String(row.ride_id || rideId),
            driverId: String(row.driver_id || ''),
            lat: row.lat,
            lng: row.lng,
            heading: typeof row.heading === 'number' ? row.heading : 0,
            speed: typeof row.speed === 'number' ? row.speed : 0,
            updatedAt: String(row.updated_at || new Date().toISOString()),
          });
        }
      }
    );
  }

  channel.subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
