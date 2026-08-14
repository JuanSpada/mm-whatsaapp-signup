// POST /api/exchange
// body: { code, waba_id?, phone_number_id?, pass? }
//
// Env vars necesarias en Vercel:
//   META_APP_ID       (App Dashboard)
//   META_APP_SECRET   (App Dashboard -> Configuración -> Básica)
//   GRAPH_VERSION     (opcional, default v26.0)
//   SIGNUP_SECRET     (opcional, para que no te lo llame cualquiera)

const V = process.env.GRAPH_VERSION || 'v26.0';
const G = `https://graph.facebook.com/${V}`;

async function gget(url) {
  const r = await fetch(url);
  const j = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(j));
  return j;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { code, waba_id, phone_number_id, pass } = req.body || {};

  if (process.env.SIGNUP_SECRET && pass !== process.env.SIGNUP_SECRET) {
    return res.status(401).json({ error: 'pass incorrecto' });
  }
  if (!code) return res.status(400).json({ error: 'falta code' });
  if (!process.env.META_APP_ID || !process.env.META_APP_SECRET) {
    return res.status(500).json({ error: 'faltan META_APP_ID / META_APP_SECRET en env vars' });
  }

  const out = { waba_id: waba_id || null, phone_number_id: phone_number_id || null };

  try {
    // 1) code -> business integration system user access token
    const tok = await gget(
      `${G}/oauth/access_token` +
      `?client_id=${encodeURIComponent(process.env.META_APP_ID)}` +
      `&client_secret=${encodeURIComponent(process.env.META_APP_SECRET)}` +
      `&code=${encodeURIComponent(code)}`
    );
    out.access_token = tok.access_token;
    out.token_type = tok.token_type;

    // OJO: este token es el que vas a usar para mandar mensajes.
    // Guardalo donde corresponda. Acá solo lo logueamos.
    console.log('[ES] access_token =', tok.access_token);

    // 2) suscribir tu app a los webhooks de esa WABA
    if (waba_id) {
      const r = await fetch(`${G}/${waba_id}/subscribed_apps`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tok.access_token}` }
      });
      out.subscribed_apps = await r.json();
    }

    // 3) traer los números de la WABA (en coexistencia el phone_number_id
    //    a veces no viene en el payload del front)
    if (waba_id) {
      try {
        const nums = await gget(
          `${G}/${waba_id}/phone_numbers` +
          `?fields=id,display_phone_number,verified_name,platform_type,code_verification_status` +
          `&access_token=${encodeURIComponent(tok.access_token)}`
        );
        out.phone_numbers = nums.data || [];
        if (!out.phone_number_id && out.phone_numbers[0]) {
          out.phone_number_id = out.phone_numbers[0].id;
        }
      } catch (e) {
        out.phone_numbers_error = e.message;
      }
    }

    return res.status(200).json(out);
  } catch (e) {
    console.error('[ES] error', e);
    return res.status(500).json({ error: e.message, partial: out });
  }
}
