/* ============================================================
   RESET 2027 — landings por dolor
   Pinta precio, planes y regalo desde config.js (RESET 2027) y
   maneja capturas, barra fija y eventos de Clarity.
   Va ANTES de js/retos.js, que pone el link de Hotmart, el canal
   y dispara ViewContent e InitiateCheckout.
   ============================================================ */
(function () {
  var cfg = window.FTN_CONFIG || {};
  var variante = document.body.getAttribute("data-variante");
  var reto = (cfg.retos || {})[variante] || {};
  var $ = function (s) { return document.querySelector(s); };
  var todos = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var pesos = function (n) { return "$" + Number(n).toLocaleString("es-MX"); };
  function clar(evento) { if (typeof window.clarity === "function") window.clarity("event", evento); }
  if (typeof window.clarity === "function") window.clarity("set", "variante", variante);

  /* ---------- Planes: solo sale el que ya tiene precio y link ---------- */
  var hay = 0;
  todos("[data-plan-bloque]").forEach(function (el) {
    var p = (reto.checkout || {})[el.getAttribute("data-plan-bloque")] || {};
    if (!p.precio || !p.url) { el.hidden = true; return; }
    hay++;
    el.hidden = false;
    el.querySelector(".js-monto").textContent = pesos(p.precio);
    var dia = el.querySelector(".js-dia"); if (dia) dia.textContent = pesos(p.porDia);
    el.querySelector(".js-nota").textContent = p.notaPlan || "";
  });
  $(".sin-precio").hidden = hay > 0;

  todos(".js-hero-precio").forEach(function (el) {
    var m = (reto.checkout || {}).mensual || {};
    el.querySelector("b").textContent = "Menos de " + pesos(m.porDia) + " al día";
    el.querySelector("small").textContent = pesos(m.precio) + " al mes";
    el.hidden = !m.precio || !m.url;
  });
  /* ---------- Regalo: si vence con la página abierta, se quita solo.
     La clase la pone el script del <head>, para que no parpadee. ---------- */
  var falta = Date.parse(reto.cierreISO || "") - Date.now();
  if (falta > 0 && falta < 2e9) setTimeout(function () {
    document.documentElement.classList.remove("con-regalo");
  }, falta);

  /* ---------- Días que faltan para el lunes 11 de enero (CDMX) ---------- */
  var dias = Math.ceil((Date.parse("2027-01-11T06:00:00Z") - Date.now()) / 864e5);
  if (dias > 1) {
    $(".faltan b").textContent = dias;
    $(".faltan").hidden = false;
  }

  /* ---------- Capturas en grande ---------- */
  var lupa = $("#lupa"), lupaImg = lupa.querySelector("img"), regreso = null;
  function cerrar() {
    lupa.hidden = true;
    document.documentElement.style.overflow = "";
    if (regreso) regreso.focus();
  }
  todos(".capturas button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var im = btn.querySelector("img");
      regreso = btn;
      lupaImg.src = im.src;
      lupaImg.alt = im.alt;
      lupa.hidden = false;
      lupa.scrollTop = 0;
      document.documentElement.style.overflow = "hidden";
      lupa.querySelector("button").focus();
      clar("captura_ampliada");
    });
  });
  lupa.addEventListener("click", cerrar);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lupa.hidden) cerrar(); });

  /* ---------- Clarity: qué duda abren y qué botón tocan ---------- */
  todos("details").forEach(function (d, i) {
    d.addEventListener("toggle", function () { if (d.open) clar("duda_" + (i + 1)); });
  });
  todos("[data-boton]").forEach(function (a) {
    a.addEventListener("click", function () { clar("boton_" + a.getAttribute("data-boton")); });
  });
  todos(".js-checkout").forEach(function (a) {
    a.addEventListener("click", function () { clar("checkout_" + a.getAttribute("data-plan")); });
  });

  /* ---------- Video: arranca solo y sin sonido al verse; con un toque suena desde el inicio.
     Eventos (Clarity y pixel): vsl_auto, vsl_mudo_10s, vsl_play (con sonido), vsl_25, vsl_50, vsl_75, vsl_fin ---------- */
  function ev(n) {
    clar(n);
    if (typeof window.fbq === "function") window.fbq("trackCustom", n, { variante: variante });
  }
  var vsl = $(".vsl-v"), son = $(".vsl-son");
  if (vsl) {
    var conSonido = false, auto = false, hitos = {};
    var suena = function (desdeCero) {
      if (conSonido) return;
      conSonido = true;
      vsl.muted = false;
      if (son) son.hidden = true;
      if (desdeCero) { try { vsl.currentTime = 0; } catch (e) {} }
      var p = vsl.play(); if (p && p.catch) p.catch(function () {});
      ev("vsl_play");
    };
    if (son) son.addEventListener("click", function () { suena(true); });
    vsl.addEventListener("volumechange", function () { if (!vsl.muted && vsl.volume > 0) suena(false); });
    vsl.addEventListener("play", function () { if (!auto) suena(false); });
    vsl.addEventListener("timeupdate", function () {
      if (!vsl.duration) return;
      if (!conSonido) {
        if (vsl.currentTime >= 10 && !hitos.m) { hitos.m = 1; ev("vsl_mudo_10s"); }
        return;
      }
      var pct = vsl.currentTime / vsl.duration * 100;
      [25, 50, 75].forEach(function (h) { if (pct >= h && !hitos[h]) { hitos[h] = 1; ev("vsl_" + h); } });
    });
    vsl.addEventListener("ended", function () { if (conSonido && !hitos.f) { hitos.f = 1; ev("vsl_fin"); } });
    var ahorro = (navigator.connection || {}).saveData;
    if ("IntersectionObserver" in window && !ahorro) {
      new IntersectionObserver(function (ents) {
        if (conSonido) return;
        if (ents[0].isIntersecting) {
          if (!vsl.paused) return;
          auto = true; vsl.muted = true;
          var p = vsl.play();
          if (p && p.then) p.then(function () {
            if (son && !conSonido) son.hidden = false;
            if (!hitos.a) { hitos.a = 1; ev("vsl_auto"); }
          }).catch(function () { auto = false; });
        } else if (!vsl.paused) { vsl.pause(); }
      }, { threshold: 0.5 }).observe(vsl);
    }
  }
  var oferta = $("#oferta");
  if (oferta && "IntersectionObserver" in window) {
    var ioOf = new IntersectionObserver(function (ents) {
      if (!ents[0].isIntersecting) return;
      ioOf.disconnect(); ev("vio_planes");
    }, { threshold: 0.2 });
    ioOf.observe(oferta);
  }

  /* ---------- Premio: el cheque brinca la primera vez que se ve ---------- */
  var premio = $(".premio");
  if (premio && "IntersectionObserver" in window) {
    var ioPremio = new IntersectionObserver(function (ents) {
      if (!ents[0].isIntersecting) return;
      ioPremio.disconnect();
      premio.classList.add("va");
      clar("vio_premio");
    }, { threshold: 0.6 });
    ioPremio.observe(premio.querySelector(".fiesta"));
  }

  /* ---------- Barra fija: nunca junto a otro botón ni sobre la oferta ---------- */
  var sticky = $(".sticky"), vistos = [];
  function pinta() { sticky.classList.toggle("on", !vistos.length && window.scrollY > 300); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        vistos = vistos.filter(function (x) { return x !== e.target; });
        if (e.isIntersecting) vistos.push(e.target);
      });
      pinta();
    });
    todos(".cta, #oferta").forEach(function (el) { io.observe(el); });
    window.addEventListener("scroll", pinta, { passive: true });
  }
})();
