/* DICTADO · /api/dictado
   GET  → {activo:true|false}: el botón de micrófono solo sale si hay llave.
   POST → audio en el cuerpo (application/octet-stream), ?tipo=mp4|webm → {texto}
   Variable en Vercel: OPENAI_API_KEY (con tope de gasto). El audio no se guarda. */
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  const llave = process.env.OPENAI_API_KEY;
  if (req.method === "GET") return res.status(200).json({ activo: Boolean(llave) });
  if (req.method !== "POST") return res.status(405).json({ error: "Solo GET o POST" });
  if (!llave) return res.status(501).json({ error: "Dictado apagado" });
  const audio = req.body;
  if (!Buffer.isBuffer(audio) || audio.length < 800) return res.status(400).json({ error: "No se escuchó nada" });
  if (audio.length > 4e6) return res.status(413).json({ error: "El audio es muy largo" });
  const tipo = req.query.tipo === "mp4" ? "mp4" : "webm";
  try {
    const f = new FormData();
    f.append("file", new Blob([audio], { type: "audio/" + tipo }), "audio." + tipo);
    f.append("model", "gpt-4o-mini-transcribe");
    f.append("language", "es");
    const r = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + llave }, body: f });
    if (!r.ok) throw new Error("OpenAI respondió " + r.status);
    return res.status(200).json({ texto: String((await r.json()).text || "").trim() });
  } catch (err) {
    console.error("[dictado]", String(err.message || err));
    return res.status(502).json({ error: "No te escuchamos bien. Intenta otra vez o usa el micrófono de tu teclado." });
  }
}
