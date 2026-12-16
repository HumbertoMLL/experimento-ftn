/* ============================================================
   REGISTRO A LA MASTERCLASS  ·  /api/registro
   ------------------------------------------------------------
   Sirve para que el formulario de la landing sea NUESTRO (nuestra
   tipografia, nuestros colores, nuestro campo de WhatsApp) y aun asi
   el registro termine en Mailvio.

   Hay dos caminos y el codigo escoge solo:

   1. ESPEJO (no necesita llave, es el que funciona desde hoy)
      Esta funcion abre el formulario de Mailvio como lo abriria un
      navegador, ve como se llaman sus campos, los rellena con lo que
      escribio la persona y manda el mismo POST que mandaria el boton
      SUBSCRIBE. Para Mailvio es un registro igual de valido; lo unico
      que cambia es quien pinta los campos.

   2. API (cuando lleguen las llaves)
      Si existen MAILVIO_ENDPOINT y MAILVIO_TOKEN, se usa la API en vez
      del espejo. Es mas estable, porque no depende de como este armado
      el HTML del formulario. La llave vive aqui, del lado del servidor:
      nunca sale al navegador.

   PARA PROBAR SIN REGISTRAR A NADIE:
      abre en el navegador  /api/registro?probar=1
   Devuelve lo que encontro dentro del formulario de Mailvio: a donde
   manda, como se llaman sus campos y cuales cree que son el nombre, el
   correo y el telefono. No registra nada. Si ese JSON se ve bien, el
   espejo va a funcionar.
   ============================================================ */

/* Tiene que ser el mismo de js/config.js → masterclass.formUrl */
const FORM_URL = process.env.MAILVIO_FORM_URL ||
  "https://mptrack.healthyvita.mx/form?am=43289&fid=64051&host=true";

/* Posadas Fest (/posadas-fest). Formulario de Mailvio del evento
   ("Registro Posadas Fest", fid 67658). Si algun dia quedara vacio, los
   registros NO llegarian a Mailvio: solo quedarian en los logs de Vercel. */
const FORM_POSADAS = process.env.MAILVIO_FORM_URL_POSADAS ||
  "https://mptrack.healthyvita.mx/form?am=43289&fid=67658&host=true";

/* Un formulario por evento. El navegador manda { evento: "posadas" };
   si no manda nada, es la masterclass, como siempre. */
/* Cartas 2027 (/cartas-2027). Falta crear su formulario en Mailvio: mientras
   este vacio, los contactos solo quedan en los logs de Vercel. */
const FORM_CARTAS = process.env.MAILVIO_FORM_URL_CARTAS || "";

const FORMULARIOS = { masterclass: FORM_URL, posadas: FORM_POSADAS, cartas: FORM_CARTAS };

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
           "(KHTML, like Gecko) Chrome/125.0 Safari/537.36";

/* ---------- Lectura del formulario de Mailvio ---------- */

function atributos(trozo) {
  const out = {};
  const re = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m;
  while ((m = re.exec(trozo))) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return out;
}

/* Que es cada campo. Se mira el type primero, porque el type no miente.
   Despues el name, el placeholder, el id y el aria-label todos juntos:
   el formulario de Mailvio llama al campo del nombre "customField-913985",
   que no dice nada, pero su placeholder si dice "Nombre". */
function clasificar(c) {
  const t = (c.type || "text").toLowerCase();
  if (t === "hidden") return "oculto";
  if (t === "submit" || t === "button" || t === "reset" || t === "image") return "boton";
  if (t === "checkbox") return "casilla";
  const pista = [c.name, c.id, c.placeholder, c["aria-label"]].filter(Boolean).join(" ").toLowerCase();
  if (t === "email" || /e?-?mail|correo/.test(pista)) return "email";
  if (t === "tel" || /phone|tel|whats|movil|mobile|celular/.test(pista)) return "telefono";
  if (/name|nombre|fname|first|nom\b/.test(pista)) return "nombre";
  return "otro";
}

async function leerFormulario(formUrl = FORM_URL) {
  const r = await fetch(formUrl, { headers: { "User-Agent": UA, Accept: "text/html" } });
  if (!r.ok) throw new Error("El formulario respondio " + r.status);
  const html = await r.text();
  const galleta = r.headers.get("set-cookie") || "";

  /* De todos los <form> de la pagina nos quedamos con el que tenga un
     campo de correo: ese es el de registro y no el buscador ni nada. */
  const formas = [...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)];
  if (!formas.length) throw new Error("No hay ningun <form> en la pagina");

  let elegida = null, campos = [];
  for (const f of formas) {
    const dentro = [...f[2].matchAll(/<(input|select|textarea)\b([^>]*?)\/?>/gi)]
      .map((i) => atributos(i[2]))
      .filter((a) => a.name)
      .map((a) => ({ name: a.name, type: a.type || "text", value: a.value || "",
                     placeholder: a.placeholder || "", clase: clasificar(a) }));
    if (dentro.some((c) => c.clase === "email")) { elegida = f; campos = dentro; break; }
    if (!elegida) { elegida = f; campos = dentro; }
  }

  const attrs = atributos(elegida[1]);
  /* El formulario de Mailvio no manda a su propia pagina: su boton hace
     un XHR a apiv2.mailvio.com. Esa es la direccion que de verdad
     registra, asi que si aparece en el codigo de la pagina, se usa esa.
     (Antes el POST iba a la pagina del formulario y cualquier respuesta
     menor a 400 se daba por buena, sin saber si Mailvio habia guardado.) */
  const xhr = html.match(/\.open\(\s*["']POST["']\s*,\s*["']([^"']+)["']/i);
  const action = xhr ? new URL(xhr[1], formUrl).toString() : new URL(attrs.action || "", formUrl).toString();
  return { action, porXhr: Boolean(xhr), metodo: (attrs.method || "POST").toUpperCase(), campos, galleta };
}

/* ---------- Armado del envio ---------- */

function armarCuerpo(campos, datos) {
  const cuerpo = new URLSearchParams();
  let puestos = { email: false, nombre: false, telefono: false };

  /* Red por si el placeholder tampoco ayuda: si sobra exactamente un
     campo de texto sin clasificar y no se encontro ninguno de nombre,
     ese sobrante es el nombre. Con uno solo no hay a que equivocarse;
     con dos o mas se prefiere no inventar. */
  const sueltos = campos.filter((c) => c.clase === "otro");
  if (!campos.some((c) => c.clase === "nombre") && sueltos.length === 1) {
    sueltos[0].clase = "nombre";
  }

  for (const c of campos) {
    if (c.clase === "oculto") cuerpo.append(c.name, c.value);          // tokens, ids de lista
    else if (c.clase === "casilla") cuerpo.append(c.name, c.value || "1"); // consentimiento
    else if (c.clase === "email") { cuerpo.append(c.name, datos.email); puestos.email = true; }
    else if (c.clase === "nombre") { cuerpo.append(c.name, datos.nombre); puestos.nombre = true; }
    else if (c.clase === "telefono") { cuerpo.append(c.name, datos.whatsapp); puestos.telefono = true; }
  }
  return { cuerpo, puestos };
}

async function porEspejo(datos, formUrl = FORM_URL) {
  const form = await leerFormulario(formUrl);
  const { cuerpo, puestos } = armarCuerpo(form.campos, datos);

  /* Sin campo de correo no hay registro que valga: mejor fallar aqui
     que mandar un POST a ciegas y creer que se guardo. */
  if (!puestos.email) throw new Error("No encontre el campo de correo en el formulario de Mailvio");

  /* Los mismos datos de rastreo que agrega el formulario original antes
     de mandarse: de que pagina salio el registro. */
  if (form.porXhr) {
    const pagina = new URL(datos.pagina || "https://www.brenvita.shop/");
    cuerpo.append("mpTrkH", pagina.host);
    cuerpo.append("mpTrkO", pagina.origin);
    cuerpo.append("mpTrkP", pagina.pathname);
    cuerpo.append("mpTrkQ", pagina.search);
    cuerpo.append("mpTrkUUID", "");
  }

  const r = await fetch(form.action, {
    method: form.metodo === "GET" ? "POST" : form.metodo,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
      Referer: formUrl,
      ...(form.galleta ? { Cookie: form.galleta.split(";")[0] } : {}),
    },
    body: cuerpo.toString(),
    redirect: "manual",
  });

  /* Un 3xx es lo normal aqui: el formulario responde redirigiendo a su
     propia pagina de gracias. */
  if (r.status >= 400) {
    const detalle = await r.text();
    throw new Error("Mailvio respondio " + r.status + " " + detalle.slice(0, 300));
  }
  /* Por XHR, Mailvio contesta 200 con un JSON (mensaje o redireccion)
     cuando si guardo. Cualquier otra cosa no cuenta como registro. */
  if (form.porXhr) {
    const texto = await r.text();
    let resp = null;
    try { resp = JSON.parse(texto); } catch (e) {}
    if (r.status !== 200 || !resp || resp.error) {
      throw new Error("Mailvio no confirmo el registro: " + r.status + " " + texto.slice(0, 300));
    }
    return { via: "espejo", telefonoGuardado: puestos.telefono, respuesta: Object.keys(resp) };
  }
  return { via: "espejo", telefonoGuardado: puestos.telefono };
}

async function porApi(datos, endpoint, token, lista) {
  const r = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      email: datos.email,
      name: datos.nombre,
      phone: datos.whatsapp,
      list_id: lista,
      source: "masterclass-10-errores",
    }),
  });
  if (!r.ok) {
    const detalle = await r.text();
    throw new Error("Mailvio respondio " + r.status + " " + detalle.slice(0, 300));
  }
  return { via: "api", telefonoGuardado: true };
}

/* ---------- La funcion ---------- */

export default async function handler(req, res) {
  const { MAILVIO_ENDPOINT, MAILVIO_TOKEN, MAILVIO_LISTA } = process.env;

  /* Modo prueba: mira el formulario y cuenta que vio. No registra nada. */
  if (req.method === "GET") {
    if (!req.query || req.query.probar !== "1") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ ok: false, error: "Solo POST. Para revisar: /api/registro?probar=1" });
    }
    const eventoPrueba = String(req.query.evento || "masterclass");
    const urlPrueba = FORMULARIOS[eventoPrueba];
    if (urlPrueba === undefined) return res.status(400).json({ ok: false, error: "Evento desconocido" });
    if (!urlPrueba) return res.status(200).json({ ok: false, evento: eventoPrueba, error: "Falta la URL del formulario de Mailvio de este evento (api/registro.js). Los registros solo quedan en los logs." });
    try {
      const f = await leerFormulario(urlPrueba);
      const vistos = (clase) => f.campos.filter((c) => c.clase === clase).map((c) => c.name);
      return res.status(200).json({
        ok: true,
        camino: eventoPrueba === "masterclass" && MAILVIO_ENDPOINT && MAILVIO_TOKEN ? "api" : "espejo",
        formulario: urlPrueba,
        manda_a: f.action,
        por_xhr: f.porXhr,
        metodo: f.metodo,
        detecte: { nombre: vistos("nombre"), email: vistos("email"), telefono: vistos("telefono") },
        ocultos: f.campos.filter((c) => c.clase === "oculto").map((c) => c.name),
        sin_clasificar: f.campos.filter((c) => c.clase === "otro").map((c) => c.name + " (placeholder: " + (c.placeholder || "ninguno") + ")"),
        todos: f.campos.map((c) => c.name + " (" + c.type + ")"),
        listo: f.campos.some((c) => c.clase === "email"),
      });
    } catch (err) {
      return res.status(502).json({ ok: false, error: String(err.message || err) });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Solo POST" });
  }

  const { nombre, email, whatsapp } = req.body || {};
  const evento = String((req.body && req.body.evento) || "masterclass");
  const formUrl = FORMULARIOS[evento];
  if (formUrl === undefined) return res.status(400).json({ ok: false, error: "Evento desconocido" });

  /* Las mismas validaciones que en el navegador, repetidas aqui: lo del
     cliente se puede saltar, lo del servidor no. */
  if (!nombre || !email) return res.status(400).json({ ok: false, error: "Faltan datos" });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ ok: false, error: "Correo invalido" });
  /* El WhatsApp es opcional mientras el formulario de Mailvio no tenga un
     campo donde guardarlo. Si viene, se valida. */
  const tel = String(whatsapp || "").replace(/\D/g, "");
  if (tel && tel.length < 10) return res.status(400).json({ ok: false, error: "WhatsApp invalido" });

  const PAGINAS = { masterclass: "https://www.brenvita.shop/masterclass", posadas: "https://www.brenvita.shop/posadas-fest", cartas: "https://www.brenvita.shop/cartas-2027" };
  const datos = { nombre: String(nombre).trim(), email: String(email).trim(), whatsapp: tel, pagina: PAGINAS[evento] };

  /* Evento sin formulario de Mailvio todavia: no hay donde guardarlo. Se
     deja escrito completo en el log (se puede recuperar a mano mientras
     dure) y la persona sigue a la pagina de gracias, donde entra al grupo
     de WhatsApp. En cuanto exista la URL del formulario, esto ya no pasa. */
  if (!formUrl) {
    console.warn("[registro] " + evento.toUpperCase() + " SIN FORMULARIO DE MAILVIO. Guardar a mano:", JSON.stringify({ ...datos, canal: String((req.body && req.body.canal) || "") }));
    return res.status(200).json({ ok: true, via: "pendiente" });
  }

  try {
    const r = evento === "masterclass" && MAILVIO_ENDPOINT && MAILVIO_TOKEN
      ? await porApi(datos, MAILVIO_ENDPOINT, MAILVIO_TOKEN, MAILVIO_LISTA)
      : await porEspejo(datos, formUrl);

    /* Si el formulario de Mailvio no tiene campo de telefono, el registro
       si entro pero el WhatsApp se perdio. Queda en el log para no
       enterarse el dia de la masterclass. */
    if (tel && !r.telefonoGuardado) {
      console.warn("[registro] Sin campo de telefono en Mailvio. WhatsApp NO guardado:", datos.email, tel);
    }
    return res.status(200).json({ ok: true, via: r.via });
  } catch (err) {
    /* Nunca se traga un registro en silencio: queda escrito completo en
       los logs de Vercel para poder recuperarlo a mano. */
    console.error("[registro] FALLO. Datos:", JSON.stringify(datos), "·", String(err.message || err));
    return res.status(502).json({ ok: false, error: "No se pudo guardar" });
  }
}
