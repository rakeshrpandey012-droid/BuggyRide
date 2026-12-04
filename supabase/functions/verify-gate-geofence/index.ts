import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const AMRAPALI_GATE_1 = { lat: 29.2225, lng: 79.4395 };
const MAX_RADIUS_METERS = 120;

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as {
      lat?: unknown;
      lng?: unknown;
      gateLat?: unknown;
      gateLng?: unknown;
    };

    if (typeof body.lat !== 'number' || typeof body.lng !== 'number') {
      return new Response(
        JSON.stringify({ allowed: false, error: 'Valid numeric lat/lng required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const targetLat = typeof body.gateLat === 'number' ? body.gateLat : AMRAPALI_GATE_1.lat;
    const targetLng = typeof body.gateLng === 'number' ? body.gateLng : AMRAPALI_GATE_1.lng;
    const distanceMeters = haversineMeters(body.lat, body.lng, targetLat, targetLng);
    const allowed = distanceMeters <= MAX_RADIUS_METERS;

    return new Response(
      JSON.stringify({
        allowed,
        distanceMeters,
        maxRadiusMeters: MAX_RADIUS_METERS,
      }),
      {
        status: allowed ? 200 : 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        allowed: false,
        error: error instanceof Error ? error.message : 'Geo-fence verification failed.',
      }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
