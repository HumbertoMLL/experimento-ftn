/* ============================================================
   QUIZ DE INFLAMACIÓN  ·  /api/quiz
   ------------------------------------------------------------
   Guarda en Neon (proyecto ftn-quiz, tabla quiz_sesiones) cómo va
   contestando cada persona: hasta qué pregunta llegó, qué contestó,
   qué resultado le salió, si dejó su WhatsApp, si vio los planes y
   a cuál le dio clic. Una fila por persona (sesion); cada aviso del
   navegador la va completando, nunca la borra.

   La conexión vive en la variable QUIZ_DATABASE_URL de Vercel: nunca
   sale al navegador. Sin dependencias: Neon acepta SQL por HTTPS.

   Si falta la variable o Neon no contesta, el quiz sigue igual: esto
   solo es el registro.
   ============================================================ */

const TEXTO = (v, max) => (typeof v === "string" && v.length <= max ? v : null);

async function sql(query, params) {
  const url = process.env.QUIZ_DATABASE_URL;
  if (!url) throw new Error("Falta QUIZ_DATABASE_URL");
  const host = new URL(url).hostname;
  const r = await fetch("https://" + host + "/sql", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Neon-Connection-String": url },
    body: JSON.stringify({ query, params }),
  });
  if (!r.ok) throw new Error("Neon respondio " + r.status + ": " + (await r.text()).slice(0, 200));
  return r.json();
}

/* ---------- Mensaje de WhatsApp (API de WhatsApp Business de Meta) ----------
   Se manda UNA vez por persona, justo cuando deja su numero. Solo corre si
   en Vercel existen estas variables; sin ellas el numero nada mas se guarda:
     WHATSAPP_TOKEN         token permanente del usuario del sistema
     WHATSAPP_PHONE_ID      id del numero que envia (no el numero)
     WHATSAPP_PLANTILLA     nombre de la plantilla aprobada, sin variables
     WHATSAPP_PLANTILLA_IDIOMA   opcional, por defecto es_MX
   Meta solo deja iniciar conversacion con una plantilla aprobada.
   Queda anotado en la fila: wa_estado (enviado / fallo), wa_enviado, wa_detalle. */
function numeroIntl(n) {
  const d = n.replace(/\D/g, "");
  if (n.startsWith("+")) return d;
  if (d.length === 10) return "52" + d;                    /* Mexico sin lada de pais */
  if (d.length === 13 && d.startsWith("521")) return "52" + d.slice(3);
  return d;
}

async function mandaWhatsapp(sesion, whatsapp) {
  const { WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_PLANTILLA } = process.env;
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_ID || !WHATSAPP_PLANTILLA) return;
  /* Aparta el envio: si ya se mando (o se esta mandando), no se repite */
  const aparta = await sql("update quiz_sesiones set wa_estado = 'enviando' where sesion = $1 and wa_estado is null returning sesion", [sesion]);
  if (!aparta.rows || !aparta.rows.length) return;
  let estado = "fallo", detalle = "";
  try {
    const r = await fetch("https://graph.facebook.com/v21.0/" + WHATSAPP_PHONE_ID + "/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + WHATSAPP_TOKEN },
      body: JSON.stringify({
        messaging_product: "whatsapp", to: numeroIntl(whatsapp), type: "template",
        template: { name: WHATSAPP_PLANTILLA, language: { code: process.env.WHATSAPP_PLANTILLA_IDIOMA || "es_MX" } },
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.messages && j.messages[0]) { estado = "enviado"; detalle = String(j.messages[0].id || ""); }
    else detalle = String((j.error && j.error.message) || r.status).slice(0, 300);
  } catch (err) { detalle = String(err.message || err).slice(0, 300); }
  if (estado === "fallo") console.error("[quiz] WhatsApp no salio:", sesion, detalle);
  await sql("update quiz_sesiones set wa_estado = $2, wa_enviado = case when $2 = 'enviado' then now() end, wa_detalle = $3 where sesion = $1", [sesion, estado, detalle]);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Solo POST" });
  }
  let b = req.body || {};
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }

  const sesion = TEXTO(b.sesion, 40);
  if (!sesion || !/^[a-z0-9-]{8,40}$/.test(sesion)) return res.status(400).json({ ok: false, error: "Sesion invalida" });

  /* Respuestas: solo claves y valores cortos, como los manda el quiz */
  const respuestas = {};
  if (b.respuestas && typeof b.respuestas === "object") {
    Object.keys(b.respuestas).slice(0, 30).forEach((k) => {
      if (!/^[a-z0-9_]{1,20}$/.test(k)) return;
      const v = b.respuestas[k];
      if (typeof v === "string" && v.length <= 30) respuestas[k] = v;
      else if (Array.isArray(v)) respuestas[k] = v.filter((x) => typeof x === "string" && x.length <= 30).slice(0, 10);
    });
  }

  let whatsapp = null;
  if (typeof b.whatsapp === "string") {
    const d = b.whatsapp.replace(/[^\d+]/g, "");
    if (/^\+?\d{10,15}$/.test(d)) whatsapp = d;
    else return res.status(400).json({ ok: false, error: "WhatsApp invalido" });
  }

  const paso = Math.max(0, Math.min(99, parseInt(b.paso, 10) || 0));
  const ua = String(req.headers["user-agent"] || "");
  const dispositivo = /Mobi|Android|iPhone/i.test(ua) ? "celular" : /iPad|Tablet/i.test(ua) ? "tablet" : "compu";

  try {
    await sql(
      `insert into quiz_sesiones
         (sesion, canal, paso, ultima_pregunta, respuestas, perfil, terminado, whatsapp, acepta_whatsapp, vio_planes, clic_plan, dispositivo)
       values ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11, $12)
       on conflict (sesion) do update set
         actualizado     = now(),
         canal           = coalesce(quiz_sesiones.canal, excluded.canal),
         paso            = greatest(quiz_sesiones.paso, excluded.paso),
         ultima_pregunta = case when excluded.paso >= quiz_sesiones.paso then coalesce(excluded.ultima_pregunta, quiz_sesiones.ultima_pregunta) else quiz_sesiones.ultima_pregunta end,
         respuestas      = quiz_sesiones.respuestas || excluded.respuestas,
         perfil          = coalesce(excluded.perfil, quiz_sesiones.perfil),
         terminado       = quiz_sesiones.terminado or excluded.terminado,
         whatsapp        = coalesce(excluded.whatsapp, quiz_sesiones.whatsapp),
         acepta_whatsapp = quiz_sesiones.acepta_whatsapp or excluded.acepta_whatsapp,
         vio_planes      = quiz_sesiones.vio_planes or excluded.vio_planes,
         clic_plan       = coalesce(excluded.clic_plan, quiz_sesiones.clic_plan)`,
      [
        sesion, TEXTO(b.canal, 40), paso, TEXTO(b.pregunta, 20), JSON.stringify(respuestas),
        TEXTO(b.perfil, 20), b.terminado === true, whatsapp, whatsapp !== null,
        b.vio_planes === true, TEXTO(b.clic_plan, 20), dispositivo,
      ]
    );
    if (whatsapp !== null) await mandaWhatsapp(sesion, whatsapp);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[quiz] No se pudo guardar:", String(err.message || err));
    return res.status(200).json({ ok: false });
  }
}
