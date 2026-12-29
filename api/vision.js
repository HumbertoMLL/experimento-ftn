/* ============================================================
   VISION BOARD 2027  ·  /api/vision
   ------------------------------------------------------------
   Guarda en Neon (mismo proyecto del quiz, tabla vision_sesiones)
   cómo va contestando cada persona: hasta qué paso llegó, qué
   eligió, su arquetipo, si terminó, qué tamaño descargó, si invitó
   a una amiga y si le dio clic a Reset. Una fila por persona
   (sesion); cada aviso la completa, nunca la borra. Guarda también
   el nombre de pila y, si lo deja, su WhatsApp.

   Usa la misma variable QUIZ_DATABASE_URL de Vercel. Si falta o
   Neon no contesta, la página sigue igual: esto solo es el registro.

   Tabla:
     create table if not exists vision_sesiones (
       sesion text primary key, creado timestamptz not null default now(),
       actualizado timestamptz not null default now(), origen text,
       paso int not null default 0, total int, respuestas jsonb not null default '{}',
       arquetipo text, terminado boolean not null default false, descargo text,
       amiga boolean not null default false, reset boolean not null default false,
       dispositivo text, nombre text, whatsapp text,
       acepta_whatsapp boolean not null default false);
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

  const respuestas = {};
  if (b.respuestas && typeof b.respuestas === "object") {
    Object.keys(b.respuestas).slice(0, 40).forEach((k) => {
      if (!/^[a-z0-9_]{1,20}$/.test(k)) return;
      const v = b.respuestas[k];
      if (typeof v === "string" && v.length <= 80) respuestas[k] = v;
    });
  }
  const entero = (v, max) => Math.max(0, Math.min(max, parseInt(v, 10) || 0));
  const ua = String(req.headers["user-agent"] || "");
  const dispositivo = /Mobi|Android|iPhone/i.test(ua) ? "celular" : /iPad|Tablet/i.test(ua) ? "tablet" : "compu";
  let whatsapp = null;
  if (typeof b.whatsapp === "string") {
    const d = b.whatsapp.replace(/[^\d+]/g, "");
    if (/^\+?\d{10,15}$/.test(d)) whatsapp = d;
    else return res.status(400).json({ ok: false, error: "WhatsApp invalido" });
  }
  const nombre = TEXTO(b.nombre, 18) || null;
  const descargo = b.descargo === "celular" || b.descargo === "compu" ? b.descargo : null;

  try {
    await sql(
      `insert into vision_sesiones
         (sesion, origen, paso, total, respuestas, arquetipo, terminado, descargo, amiga, reset, dispositivo, nombre, whatsapp, acepta_whatsapp)
       values ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       on conflict (sesion) do update set
         actualizado = now(),
         origen      = coalesce(vision_sesiones.origen, excluded.origen),
         paso        = greatest(vision_sesiones.paso, excluded.paso),
         total       = coalesce(excluded.total, vision_sesiones.total),
         respuestas  = vision_sesiones.respuestas || excluded.respuestas,
         arquetipo   = coalesce(excluded.arquetipo, vision_sesiones.arquetipo),
         terminado   = vision_sesiones.terminado or excluded.terminado,
         descargo    = case when vision_sesiones.descargo is null then excluded.descargo
                            when excluded.descargo is null or vision_sesiones.descargo = excluded.descargo then vision_sesiones.descargo
                            else 'ambos' end,
         amiga       = vision_sesiones.amiga or excluded.amiga,
         reset       = vision_sesiones.reset or excluded.reset,
         nombre      = coalesce(excluded.nombre, vision_sesiones.nombre),
         whatsapp    = coalesce(excluded.whatsapp, vision_sesiones.whatsapp),
         acepta_whatsapp = vision_sesiones.acepta_whatsapp or excluded.acepta_whatsapp`,
      [
        sesion, TEXTO(b.origen, 200) || null, entero(b.paso, 99), entero(b.total, 99) || null, JSON.stringify(respuestas),
        TEXTO(b.arquetipo, 20), b.terminado === true, descargo, b.amiga === true, b.reset === true, dispositivo, nombre, whatsapp, whatsapp !== null,
      ]
    );
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[vision] No se pudo guardar:", String(err.message || err));
    return res.status(200).json({ ok: false });
  }
}
