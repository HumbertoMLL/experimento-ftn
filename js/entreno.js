/* ENTRENOS DE EBOOK: cambia el espacio achurado por el video de config.js
   (YouTube, Vimeo o .mp4). Sin video, el achurado se queda.
   Va ANTES de js/retos.js, que pone el link de Hotmart y los eventos. */
(function () {
  var variante = document.body.getAttribute("data-variante");
  var reto = ((window.FTN_CONFIG || {}).retos || {})[variante] || {};
  var caja = document.getElementById("entreno");
  var url = (reto.videoUrl || "").trim();

  if (url) {
    var yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    var vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+)|.*[?&]h=(\w+))?/);
    var el;
    if (yt || vm) {
      el = document.createElement("iframe");
      var h = vm && (vm[2] || vm[3]);
      el.src = yt ? "https://www.youtube-nocookie.com/embed/" + yt[1] + "?rel=0&playsinline=1"
                  : "https://player.vimeo.com/video/" + vm[1] + "?playsinline=1" + (h ? "&h=" + h : "");
      el.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
      el.allowFullscreen = true;
      el.title = caja.getAttribute("data-titulo");
    } else {
      el = document.createElement("video");
      el.src = url;
      el.controls = true;
      el.playsInline = true;
      el.preload = "metadata";
    }
    caja.textContent = "";
    caja.classList.add("listo");
    caja.appendChild(el);
  }

  if (typeof window.clarity === "function") {
    window.clarity("set", "variante", variante);
    document.querySelectorAll(".js-checkout").forEach(function (a) {
      a.addEventListener("click", function () { window.clarity("event", "checkout_" + variante); });
    });
  }
})();
