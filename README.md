# Embedded Signup — WhatsApp Coexistencia

## 1. Datos que necesitás de la app de Meta

| Dato | Dónde está | Va en |
|---|---|---|
| **App ID** | App Dashboard, arriba de todo | `config.js` + env `META_APP_ID` |
| **App Secret** | App Dashboard → Configuración → Básica | env `META_APP_SECRET` (nunca en el front) |
| **Configuration ID** | Facebook Login for Business → Configurations | `config.js` |
| **Graph version** | la última estable (hoy `v26.0`) | `config.js` + env |
| **Verify token** | lo inventás vos | env `WEBHOOK_VERIFY_TOKEN` |

## 2. Configurar la app en el App Dashboard

**Productos a agregar:** WhatsApp + Facebook Login for Business.

**Facebook Login for Business → Settings → Client OAuth settings**, todo en Sí:
- Client OAuth login
- Web OAuth login
- Enforce HTTPS
- Embedded Browser OAuth Login
- Strict Mode for redirect URIs
- Login with the JavaScript SDK

En **Allowed domains** y **Valid OAuth redirect URIs** poné tu dominio de Vercel
(`tu-proyecto.vercel.app`). Sin esto el popup no devuelve nada.

**Facebook Login for Business → Configurations → Create from template** →
*WhatsApp Embedded Signup Configuration With 60 Expiration Token*.
Si la hacés a mano, elegí la variación **WhatsApp Embedded Signup** y como assets
dejá solo **WhatsApp accounts** (si pedís catálogos, páginas, etc. te suma pantallas al flujo).

**Webhooks (WhatsApp Business Account):** callback `https://tu-proyecto.vercel.app/api/webhook`,
verify token = el de tu env var. Suscribite a: `messages`, `smb_message_echoes`,
`smb_app_state_sync`, `history`, `account_update`.

## 3. Deploy

```bash
cd es-coex
# editá config.js con tu APP_ID y CONFIG_ID
npx vercel        # primera vez, hace login y crea el proyecto
npx vercel env add META_APP_ID
npx vercel env add META_APP_SECRET
npx vercel env add WEBHOOK_VERIFY_TOKEN
npx vercel env add SIGNUP_SECRET        # opcional
npx vercel --prod
```

Después agregá el dominio que te dio Vercel a **Allowed domains** y redeployeá si tocaste `config.js`.

## 4. Probar

Abrís la URL, botón azul, popup. En coexistencia la primera pantalla te tiene que
ofrecer **conectar una cuenta existente de la app WhatsApp Business** — si ves la
selección de WABA normal, el `featureType` no está agarrando.

Flujo: ponés el número que ya está en la app WhatsApp Business → te salta una
notificación **dentro de la app en el celu** → confirmás ahí → volvés y terminás.

El evento que devuelve es `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING`.

## 5. Cosas que te van a morder

- El **code dura 30 segundos**. Si lo dejás en la consola para probarlo a mano en
  Postman, tené el curl armado de antes.
- En coexistencia el `phone_number_id` **a veces no viene** en el payload del front.
  Por eso `/api/exchange` lo busca con `GET /{waba-id}/phone_numbers`.
- El teléfono tiene que tener la **app WhatsApp Business** (no WhatsApp normal) y el
  número no puede estar ya registrado en Cloud API.
- El historial se sincroniza en una ventana corta después del onboarding (webhook `history`).
  Si no estás escuchando ese webhook en ese momento, lo perdés.
- El token que sale del intercambio es el que usás para mandar mensajes.
  `console.log` está para debug — sacalo y guardalo en algún lado real.
