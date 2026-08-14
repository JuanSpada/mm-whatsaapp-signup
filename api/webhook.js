// GET  /api/webhook  -> verificación (hub.challenge)
// POST /api/webhook  -> eventos: messages, smb_message_echoes, history, account_update
//
// Env vars: WEBHOOK_VERIFY_TOKEN (inventátelo, el mismo que ponés en el App Dashboard)

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send('forbidden');
  }

  if (req.method === 'POST') {
    // En coexistencia acá te van a llegar:
    //   messages            -> mensajes entrantes de clientes (+ statuses de lo enviado por API)
    //   smb_message_echoes  -> lo que el comercial manda a mano desde la app WhatsApp Business
    //   smb_app_state_sync  -> sincronización de contactos desde el celu
    //   history             -> sincronización del historial (ventana corta post-onboarding)
    //   account_update      -> desconexión / cambios de estado de la cuenta
    for (const entry of req.body?.entry || []) {
      for (const change of entry.changes || []) {
        console.log(`[WH:${change.field}] waba=${entry.id}`, JSON.stringify(change.value));
      }
    }
    return res.status(200).send('EVENT_RECEIVED');
  }

  return res.status(405).send('method not allowed');
}
