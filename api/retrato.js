/* ============================================================
   VISION BOARD 2027  ·  /api/retrato
   ------------------------------------------------------------
   Recibe la selfie de una persona y sus escenas (área + número de
   deseo, hasta 4) y devuelve UNA sola imagen con 4 cuadritos
   (2 x 2), ella en cada escena, hecha con Gemini. La página la
   corta en 4. Así cada selfie cuesta una imagen y no cuatro.
   La selfie no se guarda: se manda a Gemini y se olvida.

   (Todavía acepta el pedido viejo de una escena por llamada,
   para quien tenga la página abierta desde antes.)

   Candados para cuidar el gasto:
   - solo sesiones que ya existen en vision_sesiones y dejaron WhatsApp
   - máximo INTENTOS selfies por persona (cada una cuenta 4 en la columna retratos)
   - máximo VISION_TOPE_DIARIO imágenes al día entre todas (600 si no se pone)
   Las escenas están escritas aquí: la página no puede mandar su
   propio texto a Gemini.

   Variables en Vercel: GEMINI_API_KEY, QUIZ_DATABASE_URL y,
   opcional, VISION_TOPE_DIARIO.

   Tablas:
     alter table vision_sesiones add column retratos int not null default 0;
     create table vision_retratos_dia (dia date primary key, n int not null default 0);
   ============================================================ */

const MODELO = "gemini-3.1-flash-image";
const POR_SESION = 10; // pedido viejo: fotos sueltas
const INTENTOS = 2;    // pedido nuevo: selfies por persona

const LUGARES = ["Top-left", "Top-right", "Bottom-left", "Bottom-right"];
const REJILLA =
  "This is a real photo of a woman. Create ONE image that is a 2x2 grid of four separate realistic candid photos of this exact same woman. The four panels are exactly the same size, each one a vertical 3:4 photo, divided by one thin straight white vertical line at the exact center and one thin straight white horizontal line at the exact center. In every panel keep her face, age, skin tone, hair, glasses if she wears them, and body shape exactly as they are in her photo. Do not make her thinner, younger or more glamorous. She is fully and casually dressed, with different clothes in each panel. Each panel is its own complete photo with her clearly visible and her face well inside the panel, never cut by the dividing lines. Natural phone-camera look, warm light, no text, no numbers, no logos. ";

/* completa a 4 escenas (si eligió menos, repite área con otro deseo) y arma el texto */
export function rejilla(pedidas) {
  const e = pedidas.slice(0, 4);
  for (let i = 0; e.length < 4 && i < 12; i++) {
    const b = pedidas[i % pedidas.length], n = ((b.n + Math.floor(i / pedidas.length)) % 4) + 1;
    if (!e.some((x) => x.area === b.area && x.n === n)) e.push({ area: b.area, n });
  }
  return REJILLA + e.map((x, i) => LUGARES[i] + " panel: " + ESCENAS[x.area][x.n - 1]).join(" ");
}

const BASE =
  "This is a real photo of a woman. Create a new realistic candid photo of this exact same woman: keep her face, age, skin tone, hair, glasses if she wears them, and body shape exactly as they are. Do not make her thinner, younger or more glamorous. She is fully and casually dressed. Natural phone-camera look, warm light, vertical photo, no text or logos. Scene: ";

const ESCENAS = {
  cuerpo: [
    "she is jogging happily in a park at sunrise, wearing comfortable running clothes and sneakers.",
    "she is at home on a yoga mat next to small dumbbells and a water bottle, smiling after a workout, wearing a loose t-shirt and leggings.",
    "she is at a wooden kitchen table happily eating a colorful healthy bowl with salmon and avocado, morning light.",
    "she is standing on a mountain viewpoint at sunrise with her arms raised in celebration, wearing a jacket and hiking clothes.",
  ],
  dinero: [
    "she is working confidently on a laptop at a bright desk with a notebook and a coffee, looking satisfied.",
    "she is smiling and holding up a set of keys in front of the door of a new home.",
    "she is at home at a table calmly reviewing her savings in a notebook, a small piggy bank beside her, relaxed and proud.",
    "she is standing by a big window in a modern apartment with a city view at dusk, holding a cup, looking content.",
  ],
  amor: [
    "she is walking on a quiet street holding hands with a partner whose face is not visible, she is smiling.",
    "she is in bed on a slow Sunday morning with two cups of coffee on a tray, in cozy pajamas, laughing, a partner's arm barely visible.",
    "she is at a candlelit dinner table in a nice restaurant, dressed up, smiling at someone across the table who is out of frame.",
    "she is watching a sunset on a beach, leaning on the shoulder of a partner seen from behind, peaceful.",
  ],
  familia: [
    "she is laughing at a long outdoor table full of food surrounded by family whose faces are turned away or softly out of focus.",
    "she is on a beach laughing with a group of friends seen from behind or out of focus.",
    "she is raising a glass in a toast at a festive dinner, hands with glasses of other people around her, faces out of frame.",
    "she is in a home kitchen baking cookies with a child seen from behind, flour on the counter, both having fun.",
  ],
  viajes: [
    "she is sitting in a window seat of an airplane, smiling, looking out at pink clouds at sunset, wearing a comfy sweater.",
    "she is at an airport holding her passport and a boarding pass next to a carry-on suitcase, excited.",
    "she is standing ankle-deep in turquoise sea water on a tropical beach, in a light summer dress and a hat, joyful.",
    "she is walking down a charming cobblestone street in an old European town, holding a coffee to go, looking around in delight.",
  ],
  trabajo: [
    "she is working on a laptop at a sunny café terrace with plants, relaxed and focused.",
    "she is in a small home studio happily packing orders into boxes, shelves with products behind her.",
    "she is on a stage holding a microphone, speaking confidently to an audience seen out of focus.",
    "she is at a tidy desk writing in a planner with a latte beside her, calm and determined.",
  ],
  calma: [
    "she is curled up in an armchair by a window reading a book, soft afternoon light, peaceful.",
    "she is at a table by a window on a slow morning, holding a warm mug and writing in a journal.",
    "she is relaxing on a cozy sofa wrapped in a blanket with a cup of tea and candles, calm evening at home.",
    "she is walking barefoot along the shore of a quiet beach at sunset, in a loose linen dress, serene.",
  ],
  casa: [
    "she is sitting happily on a cream sofa in a bright, beautiful living room full of plants.",
    "she is cooking in a beautiful bright modern kitchen, smiling, fresh ingredients on the counter.",
    "she is sitting on the edge of a neatly made bed in a calm, airy bedroom with linen bedding, holding a mug.",
    "she is on a terrace with string lights and plants at dusk, setting a table to receive guests, glowing.",
  ],
};

async function sql(query, params) {
  const url = process.env.QUIZ_DATABASE_URL;
  if (!url) throw new Error("Falta QUIZ_DATABASE_URL");
  const r = await fetch("https://" + new URL(url).hostname + "/sql", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Neon-Connection-String": url },
    body: JSON.stringify({ query, params }),
  });
  if (!r.ok) throw new Error("Neon respondio " + r.status);
  return r.json();
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Solo POST" });
  }
  let b = req.body || {};
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: "Sin llave" });

  const sesion = typeof b.sesion === "string" && /^[a-z0-9-]{8,40}$/.test(b.sesion) ? b.sesion : null;
  const pedidas = Array.isArray(b.escenas)
    ? b.escenas.slice(0, 4).map((x) => ({ area: x && x.area, n: (x && x.n) | 0 })).filter((x) => (ESCENAS[x.area] || [])[x.n - 1])
    : null;
  const escena = pedidas ? (pedidas.length ? "rejilla" : null) : (ESCENAS[b.area] || [])[(b.n | 0) - 1];
  const selfie = typeof b.selfie === "string" && b.selfie.length > 2000 && b.selfie.length < 900000 && /^[A-Za-z0-9+/=]+$/.test(b.selfie) ? b.selfie : null;
  if (!sesion || !escena || !selfie) return res.status(400).json({ ok: false, error: "Datos invalidos" });

  try {
    const s = pedidas
      ? await sql("update vision_sesiones set retratos = retratos + 4 where sesion = $1 and whatsapp is not null and retratos + 4 <= $2 returning retratos", [sesion, INTENTOS * 4])
      : await sql("update vision_sesiones set retratos = retratos + 1 where sesion = $1 and whatsapp is not null and retratos < $2 returning retratos", [sesion, POR_SESION]);
    if (!s.rows || !s.rows.length) return res.status(403).json({ ok: false, error: "limite" });
    const tope = parseInt(process.env.VISION_TOPE_DIARIO, 10) || 600;
    const d = await sql("insert into vision_retratos_dia (dia, n) values (current_date, 1) on conflict (dia) do update set n = vision_retratos_dia.n + 1 where vision_retratos_dia.n < $1 returning n", [tope]);
    if (!d.rows || !d.rows.length) return res.status(429).json({ ok: false, error: "tope" });
  } catch (e) {
    console.error("retrato: neon", e.message);
    return res.status(503).json({ ok: false, error: "registro" });
  }

  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODELO + ":generateContent", {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ inlineData: { mimeType: "image/jpeg", data: selfie } }, { text: pedidas ? rejilla(pedidas) : BASE + escena }] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:4" } },
      }),
    });
    const j = await r.json();
    const p = ((((j.candidates || [])[0] || {}).content || {}).parts || []).find((x) => x.inlineData);
    if (!p) {
      console.error("retrato: gemini sin imagen", r.status, JSON.stringify(j).slice(0, 300));
      return res.status(502).json({ ok: false, error: "sin imagen" });
    }
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ ok: true, tipo: p.inlineData.mimeType || "image/jpeg", imagen: p.inlineData.data });
  } catch (e) {
    console.error("retrato: gemini", e.message);
    return res.status(502).json({ ok: false, error: "gemini" });
  }
}
