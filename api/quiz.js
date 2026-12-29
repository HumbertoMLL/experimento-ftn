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
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[quiz] No se pudo guardar:", String(err.message || err));
    return res.status(200).json({ ok: false });
  }
}
