/* ============================================================
   QUIZ DE INFLAMACIÓN · /quiz-inflamacion
   15 preguntas → WhatsApp (opcional) → resultado armado con sus respuestas,
   plan de 7 días y planes de Reset. Cada paso se guarda en Neon (/api/quiz).
   Precio y links salen de config.js (RESET 2027); el link de Hotmart,
   el canal, ViewContent y AddToCart los pone js/retos.js, que va después.

   Para cambiar una pregunta: edita PASOS. Cada opción es
     [clave, texto, emoji, { h: 1 } | { d: 1 }]
   h = señal de descanso y estrés (etapa 1) · d = señal de digestión (etapa 2).
   El resultado NO inventa nada: solo cuenta lo que ella marcó.

   Eventos (Clarity y pixel): quiz_inicio, quiz_mitad, quiz_fin.
   Solo Clarity: quiz_p_<pregunta>, quiz_atras, boton_*, checkout_*, duda_N
   y las etiquetas perfil, freno y meta.
   ============================================================ */
(function () {
  var cfg = window.FTN_CONFIG || {};
  var variante = document.body.getAttribute("data-variante");
  var reto = (cfg.retos || {})[variante] || {};
  var $ = function (s) { return document.querySelector(s); };
  var todos = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var pesos = function (n) { return "$" + Number(n).toLocaleString("es-MX"); };
  function clar(evento) { if (typeof window.clarity === "function") window.clarity("event", evento); }
  function etiqueta(k, v) { if (typeof window.clarity === "function") window.clarity("set", k, v); }
  function ev(n, extra) {
    clar(n);
    var p = { variante: variante };
    for (var k in (extra || {})) p[k] = extra[k];
    if (typeof window.fbq === "function") window.fbq("trackCustom", n, p);
  }
  etiqueta("variante", variante);

  /* ---------- Preguntas ---------- */
  var BLOQUES = ["Primero, lo básico", "Tu descanso y tu estrés", "Tu digestión", "Tu plan"];
  var PASOS = [
    { id: "edad", b: 0, t: "Para empezar: ¿cuántos años tienes?", ops: [
      ["18-29", "18 a 29"], ["30-39", "30 a 39"], ["40-49", "40 a 49"], ["50+", "50 o más"]] },
    { id: "meta", b: 0, t: "¿Qué quieres que cambie primero?", ops: [
      ["desinflamar", "Dejar de inflamarme", "🎈"], ["energia", "Tener más energía", "⚡"],
      ["grasa", "Bajar grasa", "🔥"], ["dormir", "Dormir mejor", "😴"]] },
    { id: "hora", b: 0, t: "¿A qué hora te sientes más inflamada?", ops: [
      ["manana", "Desde que despierto", "🌅", { h: 1 }], ["comer", "Después de comer", "🍽️", { d: 1 }],
      ["noche", "En la tarde y en la noche", "🌙", { d: 1 }], ["todo", "Todo el día", "🔁", { h: 1, d: 1 }]] },

    { id: "sueno", b: 1, t: "¿Cómo duermes?",
      porque: "Dormir mal también cuenta. Por eso la semana 1 de Reset empieza por tu sueño.", ops: [
      ["bien", "Bien, 7 horas o más", "😌"], ["cansada", "Duermo, pero despierto cansada", "🥱", { h: 1 }],
      ["madrugada", "Me despierto en la madrugada", "🕒", { h: 1 }], ["poco", "Duermo menos de 6 horas", "⏰", { h: 1 }]] },
    { id: "estres", b: 1, t: "¿Qué tan seguido andas estresada?", ops: [
      ["nunca", "Casi nunca", "😌"], ["algunos", "Algunos días", "😐"],
      ["casi", "Casi todos los días", "😣", { h: 1 }], ["siempre", "Vivo así", "🤯", { h: 1 }]] },
    { id: "antojos", b: 1, t: "¿Te pegan antojos de dulce en la tarde o en la noche?",
      porque: "En la semana 1 trabajamos glucosa estable. Tus antojos me dicen cuánto pesa eso en tu plan.", ops: [
      ["nunca", "Casi nunca", "🙅‍♀️"], ["aveces", "A veces", "🍪"], ["diario", "Casi diario", "🍫", { h: 1 }]] },
    { eco: 1, b: 1 },

    { id: "comes", b: 2, t: "¿Cómo comes entre semana?", ops: [
      ["calma", "Sentada y con calma", "🪑"], ["rapido", "Rápido, a las carreras", "🏃‍♀️", { d: 1 }],
      ["salto", "Me salto comidas y luego como de más", "⏭️", { d: 1 }], ["poquito", "Como poquito todo el día", "🥗", { d: 1 }]] },
    { id: "habitos", b: 2, multi: "ninguna", t: "¿Cuáles de estas haces?", ayuda: "Marca todas las que apliquen.",
      porque: "Son cosas que inflaman y casi nadie te dice. De esto va la semana 2.", ops: [
      ["chicle", "Mastico chicle", "🫧", { d: 1 }], ["popote", "Tomo con popote", "🥤", { d: 1 }],
      ["gas", "Tomo refresco o agua mineral", "🍾", { d: 1 }], ["frijoles", "Cuezo los frijoles sin remojar", "🫘", { d: 1 }],
      ["agua", "Tomo poca agua", "💧", { d: 1 }], ["ninguna", "Ninguna", "✋"]] },
    { id: "bano", b: 2, t: "¿Cómo vas al baño?",
      porque: "La semana 2 sube tu fibra y tu agua. Esto me dice desde dónde empiezas.", ops: [
      ["diario", "Diario, sin problema", "👍"], ["tercero", "Un día sí y un día no", "🔁", { d: 1 }],
      ["batallo", "Batallo: paso días sin ir", "😖", { d: 1 }]] },
    { eco: 2, b: 2 },

    { id: "probado", b: 3, multi: "nada", t: "¿Qué has probado para desinflamarte?", ayuda: "Marca todas las que apliquen.", ops: [
      ["menos", "Comer menos", "🍽️"], ["quitar", "Quitar harinas o lácteos", "🚫"],
      ["tes", "Tés, detox o pastillas", "🍵"], ["ejercicio", "Ejercicio por mi cuenta", "🏋️‍♀️"],
      ["nada", "Nada todavía", "✋"]] },
    { id: "freno", b: 3, t: "¿Qué te ha frenado hasta ahora?", ops: [
      ["tiempo", "No tengo tiempo", "⏳"], ["inicio", "No sé por dónde empezar", "🧭"],
      ["dejo", "Empiezo y lo dejo", "🔁"], ["hambre", "Me da miedo pasar hambre", "😬"],
      ["todo", "Ya probé de todo", "🙄"]] },
    { id: "lugar", b: 3, t: "¿Dónde te queda mejor entrenar?", ops: [
      ["casa", "En casa", "🏠"], ["gym", "En el gym", "🏋️‍♀️"],
      ["dos", "Depende del día", "🔀"], ["nunca", "Nunca he entrenado", "🌱"]] },
    /* Calificación: no cambian el resultado, sirven para saber quién llega */
    { id: "ftn", b: 3, t: "¿Ya has entrenado con FTN?", ops: [
      ["actual", "Sí, hoy estoy en FTN", "💙"], ["antes", "Estuve antes", "↩️"], ["nueva", "No, sería mi primera vez", "✨"]] },
    { id: "inicio", b: 3, t: "Si tu plan te convence, ¿empezarías el lunes 11 de enero?", ops: [
      ["si", "Sí, ya quiero empezar", "🚀"], ["precio", "Depende del precio", "💸"], ["viendo", "Solo estoy viendo", "👀"]] },
    { id: "futuro", b: 3, t: "Imagínate el 7 de febrero, el último día de Reset. ¿Qué te gustaría más?", ops: [
      ["pantalon", "Que el pantalón me cierre sin pelear", "👖"], ["energia", "Despertar con energía", "☀️"],
      ["noche", "Llegar a la noche sin la panza inflamada", "🌙"], ["agusto", "Sentirme a gusto con mi cuerpo", "💗"]] }
  ];
  var PREGUNTAS = PASOS.filter(function (p) { return p.id; });
  var TOTAL = PREGUNTAS.length;

  /* ---------- Estado: se guarda por si recarga o vuelve de Hotmart ---------- */
  var LLAVE = "ftn-quiz-inflamacion";
  var estado = { r: {}, i: 0, fin: false };
  try { estado = JSON.parse(sessionStorage.getItem(LLAVE)) || estado; } catch (e) {}
  if (!estado.s) estado.s = (Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12)).toLowerCase();

  /* ---------- Registro en Neon (/api/quiz) ----------
     Una fila por persona; cada aviso la completa. Si falla, el quiz sigue. */
  var canal = ((location.search.match(/[?&]src=([\w-]+)/i) || [])[1]
    || (location.pathname.match(/quiz-inflamacion\/([\w-]+)\/?$/) || [])[1] || reto.canalDefault || "").toLowerCase();
  function avisa(datos) {
    datos.sesion = estado.s; datos.canal = canal;
    try {
      fetch("/api/quiz", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) })
        .catch(function () {});
    } catch (e) {}
  }
  function guarda() { try { sessionStorage.setItem(LLAVE, JSON.stringify(estado)); } catch (e) {} }
  var R = estado.r;

  function opcion(id, clave) {
    var p = PREGUNTAS.filter(function (x) { return x.id === id; })[0];
    return p.ops.filter(function (o) { return o[0] === clave; })[0] || [];
  }
  function lista(id) { return [].concat(R[id] || []); }
  function tiene(id, clave) { return lista(id).indexOf(clave) !== -1; }

  /* Señales: cuántas marcó de cada lado, y de cuántas posibles */
  function senales() {
    var s = { h: 0, d: 0, hMax: 0, dMax: 0 };
    PREGUNTAS.forEach(function (p) {
      var max = { h: 0, d: 0 }, suma = { h: 0, d: 0 };
      p.ops.forEach(function (o) {
        var pts = o[3] || {};
        ["h", "d"].forEach(function (k) {
          if (!pts[k]) return;
          if (p.multi) max[k] += pts[k]; else max[k] = Math.max(max[k], pts[k]);
          if (tiene(p.id, o[0])) suma[k] += pts[k];
        });
      });
      s.h += suma.h; s.d += suma.d; s.hMax += max.h; s.dMax += max.d;
    });
    s.hP = s.h / s.hMax; s.dP = s.d / s.dMax;
    s.perfil = s.hP - s.dP > 0.15 ? "descanso" : s.dP - s.hP > 0.15 ? "digestion" : "ambas";
    return s;
  }

  /* ---------- Frases que salen de sus respuestas ---------- */
  var DIJO = {
    sueno: { cansada: "Duermes, pero despiertas cansada", madrugada: "Te despiertas en la madrugada", poco: "Duermes menos de 6 horas", bien: "Duermes bien" },
    estres: { casi: "Andas estresada casi todos los días", siempre: "Vives estresada", algunos: "Te estresas algunos días", nunca: "Casi no andas estresada" },
    antojos: { diario: "Antojos de dulce casi diario", aveces: "Antojos de dulce a veces", nunca: "Casi no tienes antojos" },
    comes: { rapido: "Comes a las carreras", salto: "Te saltas comidas y luego comes de más", poquito: "Comes poquito todo el día", calma: "Comes sentada y con calma" },
    bano: { tercero: "Vas al baño un día sí y un día no", batallo: "Batallas para ir al baño", diario: "Vas al baño diario" },
    habitos: { chicle: "chicle", popote: "popote", gas: "bebidas con gas", frijoles: "frijoles sin remojar", agua: "poca agua" }
  };
  var HABITO = {
    chicle: "Con el chicle tragas aire todo el día.",
    popote: "Con el popote, más aire a la panza.",
    gas: "Ese gas también llega a tu panza.",
    frijoles: "Frijoles sin remojar: más gases. Remójalos antes de cocerlos.",
    agua: "La semana 2 va de más fibra y más agua."
  };
  function habitos() { return lista("habitos").filter(function (h) { return h !== "ninguna"; }); }
  function enlista(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " y " + a[a.length - 1]; }

  function contaste(perfil) {
    var desc = [], dig = [];
    if (R.sueno && R.sueno !== "bien") desc.push([DIJO.sueno[R.sueno], "Dormir mal también cuenta. La semana 1 de Reset empieza por tu sueño."]);
    if (R.estres === "casi" || R.estres === "siempre") desc.push([DIJO.estres[R.estres], "Vivir estresada también cuenta. En la etapa 1 va justo eso: menos estrés."]);
    if (R.antojos === "diario") desc.push([DIJO.antojos.diario, "En la etapa 1 trabajamos glucosa estable."]);
    if (R.comes === "rapido") dig.push([DIJO.comes.rapido, "Comer a las carreras también cuenta."]);
    if (R.comes === "salto") dig.push([DIJO.comes.salto, "No se trata de comer menos. Se trata del orden."]);
    if (R.comes === "poquito") dig.push([DIJO.comes.poquito, "Y de todos modos te inflamas. No se trata de comer menos. Se trata del orden."]);
    var hs = habitos();
    if (hs.length) dig.push(["Marcaste: " + enlista(hs.map(function (h) { return DIJO.habitos[h]; })),
      hs.slice(0, 2).map(function (h) { return HABITO[h]; }).join(" ")]);
    if (R.bano && R.bano !== "diario") dig.push([DIJO.bano[R.bano], "La semana 2 sube tu fibra y tu agua."]);
    var orden = perfil === "descanso" ? desc.concat(dig) : perfil === "digestion" ? dig.concat(desc) : [];
    if (perfil === "ambas") for (var i = 0; i < 4; i++) { if (desc[i]) orden.push(desc[i]); if (dig[i]) orden.push(dig[i]); }
    return orden.slice(0, 4);
  }

  var PERFIL = {
    descanso: { t: "Lo tuyo apunta a <span>cómo descansas</span>",
      p: "Lo que marcaste tiene que ver con tu sueño, tu estrés y tus antojos. Tu semana clave en Reset es la 1: Hormonas.", clave: [1],
      cita: ["Fue un reset mental y emocional enorme para mí.", "Alumna del Reto Reset"] },
    digestion: { t: "Lo tuyo apunta a <span>cómo comes</span>",
      p: "Lo que marcaste tiene que ver con tu digestión: cómo comes, cuánta agua tomas y un par de hábitos que meten aire. Tu semana clave en Reset es la 2: Digestión.", clave: [2],
      cita: ["No había podido desinflamar y menos en un corto tiempo.", "Alumna del Reto Reset"] },
    ambas: { t: "A ti se te <span>juntan las dos cosas</span>",
      p: "Marcaste señales de descanso y de digestión casi por igual. Por eso Reset va en orden: primero la semana 1 y luego la 2.", clave: [1, 2],
      cita: ["Mi digestión cambió por completo y empecé a dormir increíblemente bien.", "Alumna de FTN"] }
  };
  var PROBADO = [
    ["menos", "Ya probaste comer menos. Aquí no se trata de comer menos. Se trata del orden."],
    ["quitar", "Ya probaste quitarte cosas. En Reset entiendes qué te cae mal, sin quitarte media lista del súper."],
    ["tes", "Ya probaste tés y detox. Aquí vas por etapas: hormonas, digestión y recomposición."],
    ["ejercicio", "Ya lo intentaste sola. Aquí no empiezas sola."],
    ["nada", "Qué bueno que empiezas aquí: no tienes que adivinar por dónde."]
  ];
  var FRENO = {
    tiempo: ["30 minutos. A la hora que puedas.", "Los menús son sencillos y los entrenos son de 30 minutos, en casa o en el gym. Está pensado para tu vida como está hoy, no para cuando tengas menos pendientes."],
    inicio: ["No tienes que adivinar.", "Reset ya trae el orden: semana 1 hormonas, semana 2 digestión, semanas 3 y 4 recomposición. Abres la app de FTN y haces lo de hoy."],
    dejo: ["Empezar nunca fue tu problema. Seguir sola, sí.", "Son 4 semanas, una etapa a la vez, y cada fin de semana nos vemos en vivo. Si fallas un día, sigues al otro."],
    hambre: ["Comes delicioso, sin pasar hambre.", "Primero te enseñamos a comer suficiente. El déficit llega hasta la semana 3, con proteína en cada comida."],
    todo: ["No es otra dieta. Es el orden.", "No todo abdomen inflamado es grasa, y no todo se arregla con otra dieta. Por eso Reset va por etapas: primero hormonas, luego digestión y al final recomposición."]
  };
  var FUTURO = { pantalon: "el pantalón te cierra sin pelear", energia: "despiertas con energía",
    noche: "llegas a la noche sin la panza inflamada", agusto: "te sientes a gusto con tu cuerpo" };
  var META = { desinflamar: "dejar de inflamarte", energia: "tener más energía", grasa: "bajar grasa", dormir: "dormir mejor" };
  var LUGAR = { casa: "Elegiste casa: tus entrenos son de 30 minutos, sin salir.", gym: "Elegiste gym: tus rutinas son de 30 minutos.",
    dos: "Tienes rutinas para casa y para gym, y cambias cuando quieras.", nunca: "Nunca has entrenado: las primeras dos semanas son simples y poco demandantes." };

  /* ---------- El test ---------- */
  var test = $("#test"), paso = $(".q-paso"), portada = $(".q-portada"), avance = $(".q-avance");
  var atras = $(".q-atras"), cuenta = $(".q-cuenta"), barra = $(".q-barra i"), etapa = $(".q-etapa");
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };

  function numero(i) { return PASOS.slice(0, i + 1).filter(function (p) { return p.id; }).length; }

  function pinta() {
    var p = PASOS[estado.i], n = numero(estado.i);
    portada.hidden = estado.i > 0;
    avance.hidden = estado.i === 0;
    atras.hidden = estado.i === 0;
    /* La barra avanza rápido al principio y más despacio después: a la
       cuarta pregunta ya va a la mitad. Cuántas preguntas son lo dice la portada. */
    var f = (p.id ? n - 1 : n) / TOTAL;
    barra.style.width = Math.round((1 - Math.pow(1 - f, 2.8)) * 100) + "%";
    etapa.textContent = BLOQUES[p.b];
    paso.classList.remove("entra"); void paso.offsetWidth; paso.classList.add("entra");
    if (p.eco) pintaEco(p.eco); else pintaPregunta(p);
    if (estado.i > 0) { window.scrollTo(0, 0); var h = paso.querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }

  function pintaPregunta(p) {
    var html = "<h2>" + esc(p.t) + "</h2>" + (p.ayuda ? '<p class="q-ayuda">' + esc(p.ayuda) + "</p>" : "");
    html += '<div class="q-ops">' + p.ops.map(function (o) {
      return '<button type="button" class="q-op' + (o[2] ? "" : " solo-texto") + '" data-v="' + o[0] + '" aria-pressed="' + tiene(p.id, o[0]) + '">' +
        (o[2] ? "<i>" + o[2] + "</i>" : "") + "<span>" + esc(o[1]) + "</span>" + (p.multi ? '<b class="q-palomita"></b>' : "") + "</button>";
    }).join("") + "</div>";
    if (p.multi) html += '<button type="button" class="cta q-sigue">Seguir</button>';
    if (p.porque) html += '<p class="q-porque"><b>Por qué te lo pregunto</b>' + esc(p.porque) + "</p>";
    paso.innerHTML = html;
    var sigue = paso.querySelector(".q-sigue");
    function listo() { if (sigue) sigue.disabled = !lista(p.id).length; }
    listo();
    todos(".q-op").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-v");
        if (!p.multi) {
          R[p.id] = v;
          todos(".q-op").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
          setTimeout(siguiente, 200);
          return;
        }
        /* "Ninguna" quita las demás, y cualquier otra quita "Ninguna" */
        var sel = lista(p.id);
        if (sel.indexOf(v) !== -1) sel = sel.filter(function (x) { return x !== v; });
        else sel = v === p.multi ? [v] : sel.filter(function (x) { return x !== p.multi; }).concat(v);
        R[p.id] = sel;
        todos(".q-op").forEach(function (x) { x.setAttribute("aria-pressed", sel.indexOf(x.getAttribute("data-v")) !== -1); });
        guarda(); listo();
      });
    });
    if (sigue) sigue.addEventListener("click", siguiente);
  }

  /* Pausas: le regreso lo que contestó, con sus palabras */
  function pintaEco(cual) {
    var s = senales(), html;
    if (cual === 1) {
      html = '<p class="q-eco">Anotado.</p><h2>' + (s.h ? "Tu descanso sí cuenta en esto." : "Tu descanso va bien.") + "</h2>" +
        '<ul class="q-eco-l"><li>' + [DIJO.sueno[R.sueno], DIJO.estres[R.estres], DIJO.antojos[R.antojos]].join("</li><li>") + "</li></ul>" +
        '<p class="lead">' + (s.h ? "Eso es justo lo que trabajamos en la semana 1 de Reset. " : "") + "Ahora vamos con tu digestión.</p>";
    } else {
      var hs = habitos(), l = [DIJO.comes[R.comes]];
      if (hs.length) l.push("Marcaste: " + enlista(hs.map(function (h) { return DIJO.habitos[h]; })));
      l.push(DIJO.bano[R.bano]);
      html = '<p class="q-eco">Ya casi.</p><h2>Ya tengo tu descanso y tu digestión.</h2>' +
        '<ul class="q-eco-l"><li>' + l.join("</li><li>") + "</li></ul>" +
        '<p class="lead">Faltan 6 preguntas de un toque para armar tu plan.</p>';
    }
    paso.innerHTML = html + '<button type="button" class="cta q-sigue">Seguir</button>';
    paso.querySelector(".q-sigue").addEventListener("click", siguiente);
  }

  function siguiente() {
    var p = PASOS[estado.i];
    if (p.id) {
      if (!lista(p.id).length) return;
      clar("quiz_p_" + p.id);
      var una = {}; una[p.id] = R[p.id];
      avisa({ paso: numero(estado.i), pregunta: p.id, respuestas: una });
      if (estado.i === 0) ev("quiz_inicio");
      if (p.id === "antojos") ev("quiz_mitad");
    }
    if (estado.i >= PASOS.length - 1) { guarda(); pideWhats(); return; }
    estado.i++; guarda(); pinta();
  }
  atras.addEventListener("click", function () {
    if (estado.i === 0) return;
    estado.i--; if (PASOS[estado.i].eco) estado.i--;
    clar("quiz_atras"); guarda(); pinta();
  });

  /* WhatsApp: se pide al final, cuando ya contestó todo, y se puede saltar */
  function pideWhats() {
    if (estado.wa) { arma(); return; }
    portada.hidden = true; atras.hidden = true;
    barra.style.width = "100%"; etapa.textContent = "Último paso";
    paso.classList.remove("entra"); void paso.offsetWidth; paso.classList.add("entra");
    paso.innerHTML = '<p class="q-eco">¡Listo!</p><h2>Tu resultado ya está. ¿A qué WhatsApp te escribo?</h2>' +
      '<p class="q-ayuda">Para mandarte recordatorios y tips antes de que arranque Reset.</p>' +
      '<form class="q-wa" novalidate><label for="q-wa">Tu WhatsApp, con lada</label>' +
      '<input id="q-wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="55 1234 5678" maxlength="20">' +
      '<p class="q-error" hidden>Revisa tu número: van al menos 10 dígitos.</p>' +
      '<button type="submit" class="cta">Ver mi resultado</button></form>' +
      '<p class="q-legal">Al dejar tu número aceptas que FTN te escriba por WhatsApp. Puedes pedir que dejemos de escribirte cuando quieras.</p>' +
      '<p><button type="button" class="q-salta">Ver mi resultado sin dejar mi número</button></p>';
    window.scrollTo(0, 0);
    var campo = paso.querySelector("input"), error = paso.querySelector(".q-error");
    paso.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = campo.value.replace(/[^\d+]/g, "");
      if (!/^\+?\d{10,15}$/.test(n)) { error.hidden = false; campo.focus(); return; }
      estado.wa = "si"; guarda();
      avisa({ paso: TOTAL + 1, pregunta: "whatsapp", whatsapp: n });
      ev("quiz_whatsapp");
      if (window.ftnTrack) window.ftnTrack("Lead", { content_name: reto.nombre, variante: variante });
      arma();
    });
    paso.querySelector(".q-salta").addEventListener("click", function () {
      estado.wa = "no"; guarda(); clar("quiz_whatsapp_salta");
      avisa({ paso: TOTAL + 1, pregunta: "sin_whatsapp" });
      arma();
    });
  }

  /* Armado: un par de segundos, y solo dice lo que de verdad se junta */
  function arma() {
    portada.hidden = true; atras.hidden = true; cuenta.textContent = "";
    barra.style.width = "100%"; etapa.textContent = "Listo";
    paso.innerHTML = '<h2>Estoy juntando tus respuestas</h2><ul class="q-eco-l q-arma">' +
      "<li>Tu descanso y tu estrés</li><li>Tu digestión</li><li>Tu rutina y lo que te ha frenado</li></ul>";
    window.scrollTo(0, 0);
    var lis = paso.querySelectorAll("li"), lento = !window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    [].forEach.call(lis, function (li, i) { setTimeout(function () { li.classList.add("ya"); }, lento ? 350 + i * 600 : 0); });
    setTimeout(function () { estado.fin = true; guarda(); resultado(true); }, lento ? 2300 : 300);
  }

  /* ---------- Resultado ---------- */
  /* El cuerpo simbólico: 4 zonas. Cada una sale de una respuesta:
     [zona, emoji hoy, texto hoy, emoji con Reset, texto con Reset] */
  function zonas() {
    var z = [];
    z.push(R.estres === "casi" || R.estres === "siempre" ? ["cabeza", "🌪️", "Cabeza a mil", "🌤️", "Menos estrés"]
      : R.estres === "algunos" ? ["cabeza", "☁️", "Estrés a ratos", "🌤️", "Menos estrés"]
      : ["cabeza", "🌤️", "Cabeza tranquila", "🌤️", "Así se queda"]);
    var su = { madrugada: ["🕒", "Sueño cortado"], cansada: ["🥱", "Despiertas cansada"], poco: ["⏰", "Duermes poco"] }[R.sueno];
    z.push(su ? ["sueno", su[0], su[1], "😴", "Dormir mejor"] : ["sueno", "😴", "Duermes bien", "😴", "Así se queda"]);
    z.push(R.antojos === "diario" ? ["pecho", "🍫", "Antojos casi diario", "⚖️", "Glucosa estable"]
      : R.antojos === "aveces" ? ["pecho", "🍪", "Antojos a ratos", "⚖️", "Glucosa estable"]
      : ["pecho", "⚖️", "Sin antojos", "⚖️", "Así se queda"]);
    z.push(["panza", "🎈", "Panza inflamada", "🍃", "Menos inflamación"]);
    return z;
  }
  var MONO = '<svg viewBox="0 0 200 330" aria-hidden="true"><path d="M58 122C36 142 30 166 34 192M142 122c22 20 28 44 24 70M82 236l-6 84M118 236l6 84"/>' +
    '<path class="tronco" d="M100 90C60 94 52 132 54 172c2 44 12 64 46 66 34-2 44-22 46-66 2-40-6-78-46-82Z"/><circle class="tronco" cx="100" cy="52" r="37"/></svg>';

  /* Tips del plan de 7 días. zona → lista de candidatos; `si` decide cuál le toca. */
  var TIPS = /*TIPS*/{
    papel:   { e: "📝", t: "Vacía tu cabeza en papel", como: "Antes de dormir, 5 minutos: escribe todo lo que traes pendiente para mañana. Con pluma, sin orden.", porque: "En un estudio pequeño, escribir 5 minutos los pendientes ayudó a dormirse más rápido que escribir lo ya hecho.", fuente: "Scullin, 2018", url: "https://pubmed.ncbi.nlm.nih.gov/29058942/" },
    respira: { e: "🌬️", t: "5 minutos de respiración lenta", como: "Una vez al día: inhala 4 segundos por la nariz y exhala 6 por la boca. Pon un cronómetro y ya.", porque: "Los ejercicios de respiración se asocian con menos estrés, según un análisis de 12 estudios con 785 adultos.", fuente: "Fincham, 2023", url: "https://pubmed.ncbi.nlm.nih.gov/36624160/" },
    cafe:    { e: "☕", t: "Tu último café, antes de las 2", como: "Café, té negro o refresco de cola: el último antes de las 2 de la tarde. Después, agua o té sin cafeína.", porque: "En un estudio pequeño, una dosis alta de cafeína 6 horas antes de acostarse redujo el tiempo de sueño.", fuente: "Drake, 2013", url: "https://pubmed.ncbi.nlm.nih.gov/24235903/" },
    horario: { e: "🌙", t: "Acuéstate 30 minutos antes", como: "Esta semana, a la cama 30 minutos antes y a la misma hora los 7 días. El celular se queda lejos.", porque: "Los expertos en sueño coinciden: dormir y despertar a horas parecidas es importante para tu salud.", fuente: "National Sleep Foundation, 2023", url: "https://pubmed.ncbi.nlm.nih.gov/37684151/" },
    orden:   { e: "🥗", t: "Primero la verdura y la proteína", como: "En cada comida, empieza por la verdura y la proteína. El arroz, la tortilla o el pan, al final.", porque: "En estudios pequeños, comer primero verduras y proteína y al final los carbohidratos moderó la subida de azúcar.", fuente: "Shaheen, 2024", url: "https://pubmed.ncbi.nlm.nih.gov/39559800/" },
    aire:    { e: "💨", t: "7 días sin tragar aire", como: "Una semana sin chicle, sin popote y sin bebidas con gas. Es de lo más fácil de probar.", porque: "Mascar chicle, usar popote o comer con prisa puede hacerte tragar más aire, y las bebidas con gas suman.", fuente: "Colegio Americano de Gastroenterología", url: "https://gi.org/topics/belching-bloating-and-flatulence/" },
    despacio:{ e: "🍽️", t: "Come sentada y sin prisa", como: "Una comida al día, sentada y sin pantalla. Suelta el cubierto entre bocados y que te dure 20 minutos.", porque: "Comer con prisa puede hacerte tragar más aire. Y comer más despacio se asocia con comer un poco menos.", fuente: "Robinson, 2014", url: "https://pubmed.ncbi.nlm.nih.gov/24847856/" },
    fibra:   { e: "🥝", t: "Fibra y agua, poquito a poquito", como: "Suma una porción de fruta o verdura al día (2 kiwis funcionan muy bien) y un vaso de agua con cada comida.", porque: "En un estudio con 79 personas con estreñimiento, comer 2 kiwis verdes al día ayudó a mejorarlo. Súbele poco a poco: al inicio la fibra puede dar más gas.", fuente: "Chey, 2021", url: "https://pubmed.ncbi.nlm.nih.gov/34074830/" },
    frijoles:{ e: "🫘", t: "Remoja tus frijoles", como: "Déjalos en agua toda la noche, tira esa agua y cuécelos en agua nueva.", porque: "Remojar los frijoles y tirar esa agua reduce parte de los azúcares que producen gas.", fuente: "Queiroz, 2002", url: "https://pubmed.ncbi.nlm.nih.gov/12489819/" },
    camina:  { e: "🚶‍♀️", t: "Camina 10 minutos después de comer", como: "Después de tu comida más pesada, 10 minutos caminando. Sin ropa deportiva, a tu paso.", porque: "En un estudio con 94 personas con hinchazón, caminar 10 a 15 minutos después de comer mejoró sus síntomas.", fuente: "Hosseini-Asl, 2021", url: "https://pubmed.ncbi.nlm.nih.gov/33868611/" }
  }/*FIN*/;
  function plan7(z) {
    var hs = habitos(), out = [];
    function pon(k) { if (TIPS[k] && out.indexOf(TIPS[k]) === -1) out.push(TIPS[k]); }
    if (R.estres === "casi" || R.estres === "siempre") pon("papel"); else if (R.estres === "algunos") pon("respira");
    if (R.sueno === "madrugada" || R.sueno === "cansada") pon("cafe"); else if (R.sueno === "poco") pon("horario");
    if (R.antojos === "diario" || R.antojos === "aveces") pon("orden");
    if (hs.indexOf("chicle") !== -1 || hs.indexOf("popote") !== -1 || hs.indexOf("gas") !== -1) pon("aire");
    else if (R.comes === "rapido") pon("despacio");
    if (R.bano && R.bano !== "diario" || hs.indexOf("agua") !== -1) pon("fibra");
    if (hs.indexOf("frijoles") !== -1 && out.length < 5) pon("frijoles");
    pon("camina");
    return out.slice(0, 5);
  }

  /* Hasta dónde baja en la página final: Clarity y, lo importante, Neon */
  var hitosListos = false;
  function hitos() {
    if (hitosListos || !("IntersectionObserver" in window)) return;
    hitosListos = true;
    [["#oferta", "res_planes"], ["#plan7", "res_plan7"], [".r-razones", "res_razones"], [".r-premio", "res_premio"],
     [".r-plan", "res_semanas"], ["#oferta2", "res_planes_final"]].forEach(function (x) {
      var el = $(x[0]); if (!el) return;
      var io = new IntersectionObserver(function (ents) {
        if (!ents[0].isIntersecting) return;
        io.disconnect(); clar(x[1]);
        if (x[1] === "res_planes") avisa({ vio_planes: true });
      }, { threshold: 0.25 });
      io.observe(el);
    });
  }

  function resultado(nuevo) {
    var s = senales(), P = PERFIL[s.perfil];
    $(".r-titulo").innerHTML = P.t;

    var z = zonas();
    [[".hoy", 1], [".con", 3]].forEach(function (l) {
      $(l[0] + " .r-mono").innerHTML = MONO + z.map(function (x) { return '<span class="z-' + x[0] + '">' + x[l[1]] + "</span>"; }).join("");
    });
    $(".r-cambia").innerHTML = z.map(function (x) {
      return "<li><span><i>" + x[1] + "</i>" + x[2] + "</span><b>→</b><span><i>" + x[3] + "</i>" + x[4] + "</span></li>";
    }).join("");

    /* Plan de 7 días: una acción por zona que marcó, y siempre la de la panza */
    $(".r-tips").innerHTML = plan7(z).map(function (t) {
      return "<li><i>" + t.e + "</i><h3>" + esc(t.t) + "</h3><p>" + esc(t.como) + "</p>" +
        (t.porque ? '<p class="r-porque"><b>Por qué:</b> ' + esc(t.porque) +
          (t.fuente ? ' <a href="' + t.url + '" target="_blank" rel="noopener">' + esc(t.fuente) + "</a>" : "") + "</p>" : "") + "</li>";
    }).join("");
    $(".r-ya").hidden = R.ftn !== "actual";
    $(".r-bajada").textContent = (s.h + s.d === 0)
      ? "Marcaste muy pocas señales, y qué bueno. Reset te lleva por las 3 etapas en orden para que siga así." : P.p;
    $(".r-barras").innerHTML =
      '<section class="' + (s.hP >= s.dP ? "mas" : "") + '"><p>Descanso y estrés <small>' + s.h + " de " + s.hMax + ' señales</small></p><div><i data-w="' + s.hP + '"></i></div></section>' +
      '<section class="' + (s.dP >= s.hP ? "mas" : "") + '"><p>Digestión <small>' + s.d + " de " + s.dMax + ' señales</small></p><div><i data-w="' + s.dP + '"></i></div></section>';

    var c = contaste(s.perfil);
    $(".r-lista").innerHTML = c.map(function (x) { return "<li><b>" + esc(x[0]) + "</b>" + esc(x[1]) + "</li>"; }).join("");
    var prob = PROBADO.filter(function (x) { return tiene("probado", x[0]); })[0] || PROBADO[4];
    $(".r-remate").textContent = prob[1];

    /* Las 3 etapas, con lo suyo marcado en la que le toca */
    var hs = habitos();
    var porTi = {
      1: R.sueno && R.sueno !== "bien" ? "Me dijiste: “" + opcion("sueno", R.sueno)[1].toLowerCase() + "”. Empezamos por ahí."
        : (R.estres === "casi" || R.estres === "siempre") ? "Me dijiste que andas estresada. Empezamos por ahí."
        : R.antojos === "diario" ? "Me dijiste que los antojos te pegan casi diario. Empezamos por ahí." : "",
      2: hs.length ? "Marcaste " + enlista(hs.map(function (h) { return DIJO.habitos[h]; })) + ". Aquí lo acomodamos."
        : R.bano && R.bano !== "diario" ? "Me dijiste que batallas para ir al baño. Aquí lo trabajamos."
        : R.comes && R.comes !== "calma" ? "Me dijiste: “" + opcion("comes", R.comes)[1].toLowerCase() + "”. Aquí lo acomodamos." : "",
      3: (R.meta === "grasa" ? "Quieres bajar grasa: el déficit llega en la semana 3, con proteína en cada comida. " : "") + (LUGAR[R.lugar] || "")
    };
    var ET = [
      [1, "Semana", "1", "Etapa 1: Hormonas", "Dormir mejor, glucosa estable y menos estrés."],
      [2, "Semana", "2", "Etapa 2: Digestión", "Más fibra y agua, menos inflamación y adiós pesadez."],
      [3, "Semanas", "3 y 4", "Etapa 3: Recomposición", "Más músculo y menos % de grasa."]
    ];
    $(".r-etapas").innerHTML = ET.map(function (e) {
      var clave = P.clave.indexOf(e[0]) !== -1;
      return '<li class="' + (clave ? "clave" : "") + '"><span class="num"><small>' + e[1] + "</small>" + e[2] + "</span>" +
        (clave ? '<p class="tuya">Tu semana clave</p>' : "") + "<h3>" + e[3] + "</h3><p>" + e[4] + "</p>" +
        (porTi[e[0]] ? '<p class="por-ti">' + esc(porTi[e[0]]) + "</p>" : "") + "</li>";
    }).join("");
    $(".r-futuro").textContent = "Imagínate el 7 de febrero: " + (FUTURO[R.futuro] || FUTURO.agusto) + ".";
    var dias = Math.ceil((Date.parse("2027-01-11T06:00:00Z") - Date.now()) / 864e5);
    $(".r-donde").textContent = "Arrancamos el lunes 11 de enero." + (dias > 1 ? " Faltan " + dias + " días." : "");

    /* 3 razones: su semana clave, lo que la ha frenado y que no va sola */
    var f = FRENO[R.freno] || FRENO.inicio;
    var claveTxt = s.perfil === "ambas" ? "Tus semanas clave son la 1 y la 2: Hormonas y Digestión."
      : s.perfil === "descanso" ? "Tu semana clave es la 1: Hormonas." : "Tu semana clave es la 2: Digestión.";
    var razones = [
      ["Va en el orden que tu cuerpo necesita", claveTxt + " " + (porTi[P.clave[0]] || "")],
      [f[0], "Me dijiste: “" + (opcion("freno", R.freno)[1] || "No sé por dónde empezar") + "”. " + f[1]],
      ["No lo haces sola", "Cada fin de semana nos vemos en vivo, y entras a una comunidad de mujeres que van en la misma semana que tú."]
    ];
    $(".r-raz").innerHTML = razones.map(function (x, i) {
      return "<li><span>" + (i + 1) + "</span><h3>" + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></li>";
    }).join("");
    $(".r-cita").innerHTML = "“" + P.cita[0] + "”<cite>" + P.cita[1] + "</cite>";
    $(".r-oferta-p").textContent = "4 semanas para " + (META[R.meta] || META.desinflamar) + ", con Bren y su equipo. Y participas por $100,000.";

    test.hidden = true;
    $("#resultado").hidden = false;
    window.scrollTo(0, 0);
    setTimeout(function () { todos(".r-barras i").forEach(function (i) { i.style.width = Math.max(4, Math.round(i.getAttribute("data-w") * 100)) + "%"; }); }, 80);

    etiqueta("perfil", s.perfil); etiqueta("freno", R.freno || ""); etiqueta("meta", R.meta || "");
    etiqueta("intencion", R.inicio || ""); etiqueta("ftn", R.ftn || ""); etiqueta("whatsapp", estado.wa || "");
    if (nuevo) {
      ev("quiz_fin", { perfil: s.perfil, freno: R.freno, meta: R.meta, intencion: R.inicio });
      avisa({ paso: TOTAL + 2, pregunta: "resultado", perfil: s.perfil, terminado: true });
    }
    hitos();
    barraFija();
  }

  $(".q-repetir").addEventListener("click", function () {
    try { sessionStorage.removeItem(LLAVE); } catch (e) {}
    location.href = location.pathname;
  });

  /* ---------- Planes: precio y nota desde config.js ---------- */
  todos("[data-plan-bloque]").forEach(function (el) {
    var p = (reto.checkout || {})[el.getAttribute("data-plan-bloque")] || {};
    if (!p.precio || !p.url) { el.hidden = true; return; }
    el.hidden = false;
    el.querySelector(".js-monto").textContent = pesos(p.precio);
    el.querySelector(".js-dia").textContent = pesos(p.porDia);
    el.querySelector(".js-nota").textContent = p.notaPlan || "";
  });

  /* ---------- Clarity: qué duda abren y qué botón tocan ---------- */
  todos("details").forEach(function (d, i) {
    d.addEventListener("toggle", function () { if (d.open) clar("duda_" + (i + 1)); });
  });
  todos("[data-boton]").forEach(function (a) {
    a.addEventListener("click", function () { clar("boton_" + a.getAttribute("data-boton")); });
  });
  todos(".js-checkout").forEach(function (a) {
    a.addEventListener("click", function () {
      clar("checkout_" + a.getAttribute("data-plan"));
      avisa({ clic_plan: a.getAttribute("data-plan") });
    });
  });

  /* ---------- Barra fija: nunca junto a otro botón ni sobre la oferta ---------- */
  var barraLista = false;
  function barraFija() {
    if (barraLista || !("IntersectionObserver" in window)) return;
    barraLista = true;
    var sticky = $(".sticky"), vistos = [];
    function ve() { sticky.classList.toggle("on", !vistos.length && window.scrollY > 300); }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        vistos = vistos.filter(function (x) { return x !== e.target; });
        if (e.isIntersecting) vistos.push(e.target);
      });
      ve();
    }, { rootMargin: "0px 0px -90px 0px" });
    todos("#resultado .cta, #oferta, #oferta2").forEach(function (el) { io.observe(el); });
    window.addEventListener("scroll", ve, { passive: true });
  }

  /* ---------- Arranque ---------- */
  if (estado.fin && PREGUNTAS.every(function (p) { return lista(p.id).length; })) resultado(false);
  else { if (estado.i >= PASOS.length) estado.i = 0; pinta(); }
})();
