import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AlertRequest {
  event: 'DRIVER_NEAR' | 'PASS_EXPIRING' | 'UTR_APPROVED';
  title: string;
  body: string;
  recipientPhone?: string;
  recipientEmail?: string;
  metadata?: Record<string, unknown>;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = (await req.json()) as AlertRequest;
    const whatsappToken = Deno.env.get('WHATSAPP_CLOUD_TOKEN');
    const whatsappPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
    const msg91Key = Deno.env.get('MSG91_AUTH_KEY');

    const channels: string[] = [];

    if (whatsappToken && whatsappPhoneId && payload.recipientPhone) {
      const cleanPhone = payload.recipientPhone.replace(/[^0-9]/g, '');
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${whatsappPhoneId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${whatsappToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`,
            type: 'text',
            text: { body: `${payload.title}\n${payload.body}` },
          }),
        }
      );
      if (res.ok) channels.push('whatsapp');
    }

    if (msg91Key && payload.recipientPhone) {
      channels.push('msg91_queued');
    }

    return new Response(
      JSON.stringify({
        ok: true,
        event: payload.event,
        channels: channels.length > 0 ? channels : ['logged_only'],
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to send ride alert',
      }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
