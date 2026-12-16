/* DICTADO · /api/dictado
   GET  → {activo:true|false}: el botón de micrófono solo sale si hay llave.
   POST → audio en el cuerpo (application/octet-stream), ?tipo=mp4|webm → {texto}
   Whisper por OpenRouter. Variable en Vercel: OPENROUTER_API_KEY. El audio no se guarda. */
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  const llave = process.env.OPENROUTER_API_KEY;
  if (req.method === "GET") return res.status(200).json({ activo: Boolean(llave) });
  if (req.method !== "POST") return res.status(405).json({ error: "Solo GET o POST" });
  if (!llave) return res.status(501).json({ error: "Dictado apagado" });
  const audio = req.body;
  if (!Buffer.isBuffer(audio) || audio.length < 800) return res.status(400).json({ error: "No se escuchó nada" });
  if (audio.length > 4e6) return res.status(413).json({ error: "El audio es muy largo" });
  const tipo = req.query.tipo === "mp4" ? "m4a" : "webm";
  try {
    const r = await fetch("https://openrouter.ai/api/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: "Bearer " + llave, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai/whisper-large-v3", language: "es", input_audio: { data: audio.toString("base64"), format: tipo } }),
    });
    if (!r.ok) throw new Error("OpenRouter respondió " + r.status);
    return res.status(200).json({ texto: String((await r.json()).text || "").trim() });
  } catch (err) {
    console.error("[dictado]", String(err.message || err));
    return res.status(502).json({ error: "No te escuchamos bien. Intenta otra vez o usa el micrófono de tu teclado." });
  }
}
