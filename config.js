// ============================================================
//  EDITÁ ESTO ANTES DE DEPLOYAR
// ============================================================
window.ES_CONFIG = {
  // App Dashboard -> arriba de todo
  APP_ID: "PONE_TU_APP_ID",

  // Facebook Login for Business -> Configurations -> ID de la config
  CONFIG_ID: "PONE_TU_CONFIG_ID",

  // Versión de Graph API (la última estable)
  GRAPH_VERSION: "v26.0",

  // true  = Coexistencia (conectar número que ya está en la app WhatsApp Business)
  // false = flujo Cloud API normal (número nuevo)
  COEXISTENCE: true,

  // Si pusiste SIGNUP_SECRET en las env vars de Vercel, repetilo acá.
  // Dejalo "" si no usás secret.
  CLIENT_SECRET_PASS: "",
};
