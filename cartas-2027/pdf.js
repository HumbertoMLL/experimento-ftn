/* Arma los dos PDF de /cartas-2027 sobre las plantillas de FTN.
   Corre igual en el navegador (PDFLib y fontkit globales) y en Node.
   cargar(nombre) devuelve los bytes de un archivo de /assets/cartas-2027/. */
(function (raiz) {
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var ITALICA = 11; // grados de inclinación, como en la plantilla

  function renglones(texto, fuente, tam, ancho) {
    var sal = [], linea = "";
    String(texto).trim().split(/\s+/).forEach(function (p) {
      var prueba = linea ? linea + " " + p : p;
      if (linea && fuente.widthOfTextAtSize(prueba, tam) > ancho) { sal.push(linea); linea = p; }
      else linea = prueba;
      // Una palabra más larga que el renglón se parte
      while (fuente.widthOfTextAtSize(linea, tam) > ancho && linea.length > 1) {
        var n = linea.length;
        while (n > 1 && fuente.widthOfTextAtSize(linea.slice(0, n), tam) > ancho) n--;
        sal.push(linea.slice(0, n)); linea = linea.slice(n);
      }
    });
    if (linea) sal.push(linea);
    return sal;
  }

  // Baja la letra hasta que quepa en el número de renglones
  function ajustar(texto, fuente, tam, ancho, maximo, minimo) {
    var r = renglones(texto, fuente, tam, ancho);
    while (r.length > maximo && tam > minimo) { tam -= 0.1; r = renglones(texto, fuente, tam, ancho); }
    return { tam: tam, r: r, cabe: r.length <= maximo };
  }

  // Emojis y signos que las fuentes no tienen
  function limpiar(t, fuente) {
    var tiene = new Set(fuente.getCharacterSet());
    return Array.from(String(t || "").normalize("NFC")).filter(function (c) { return /\s/.test(c) || tiene.has(c.codePointAt(0)); }).join("").replace(/\s+/g, " ").trim();
  }

  async function abrir(L, fk, cargar, fuentes, imagenes) {
    var doc = await L.PDFDocument.create(); doc.registerFontkit(fk);
    var f = {}, im = {};
    await Promise.all(fuentes.map(async function (n) { f[n] = await doc.embedFont(await cargar(n + ".ttf"), { subset: true }); }));
    await Promise.all(imagenes.map(async function (n) { im[n] = await doc.embedPng(await cargar(n + ".png")); }));
    return { doc: doc, f: f, im: im };
  }

  /* datos = { palabra, carta2027:{parrafos,firma}, meses:[{mes,intencion,parrafos}] } */
  async function cartas(L, fk, cargar, datos) {
    var W = 792, H = 612, avisos = [];
    var a = await abrir(L, fk, cargar, ["Coolvetica", "Poppins-Regular", "Poppins-BoldItalic"],
      [].concat.apply(["fondo-carta", "corona", "corona-chica", "firma"], MESES.slice(1).concat("2027").map(function (m) { return ["ico-" + m, "ico-" + m + "-chico"]; })));
    var doc = a.doc, cool = a.f["Coolvetica"], pop = a.f["Poppins-Regular"], popB = a.f["Poppins-BoldItalic"];

    var X = 447, ANCHO = 293, ARRIBA = 115.8, MAX = 334;
    function medir(parrafos, s) {
      for (;; s -= 0.05) {
        var bloques = parrafos.map(function (t) { return renglones(limpiar(t, pop), pop, s, ANCHO); });
        var n = bloques.reduce(function (c, b) { return c + b.length; }, 0);
        var alto = (n - 1) * s * 1.515 + (bloques.length - 1) * s;
        if (alto <= MAX || s <= 6.6) return { s: s, bloques: bloques, alto: alto };
      }
    }
    /* Una sola medida de letra para las 13 hojas: la más grande con la que
       caben todas. Si una carta salió muy larga, solo esa baja de 8.35. */
    var todas = [datos.carta2027].concat(datos.meses);
    var s0 = Math.max(8.35, Math.min.apply(null, todas.map(function (t) { return medir(t.parrafos, 9.2).s; })));

    function hoja(rotulo, icono, parrafos, pie, firma) {
      var p = doc.addPage([W, H]);
      p.drawImage(a.im["fondo-carta"], { x: 0, y: 0, width: W, height: H });

      /* Portada */
      var tam = 36.97, t1 = "Querido ", ancho = cool.widthOfTextAtSize(t1 + rotulo, tam);
      if (ancho > 268) { tam *= 268 / ancho; ancho = 268; }
      var x = 197.5 - ancho / 2, yb = H - 250.3;
      p.drawText(t1, { x: x, y: yb, size: tam, font: cool });
      p.drawText(rotulo, { x: x + cool.widthOfTextAtSize(t1, tam), y: yb, size: tam, font: cool, xSkew: L.degrees(0), ySkew: L.degrees(ITALICA) });
      var ic = a.im[icono], wi = icono === "corona" ? 46 : 42, hi = wi * ic.height / ic.width;
      p.drawImage(ic, { x: 197 - wi / 2, y: H - 215 , width: wi, height: hi });

      /* Carta: 347 pt de alto disponibles antes de la firma */
      var m = medir(parrafos, s0), s = m.s, bloques = m.bloques, alto = m.alto;
      if (alto > MAX) avisos.push(rotulo + ": la carta no cabe");
      var y = H - ARRIBA;
      bloques.forEach(function (b) {
        b.forEach(function (l) { p.drawText(l, { x: X, y: y, size: s, font: pop }); y -= s * 1.515; });
        y -= s;
      });

      /* Firma */
      if (firma) {
        ["Con cariño,", limpiar(firma, popB)].forEach(function (l, i) {
          p.drawText(l, { x: 741.5 - popB.widthOfTextAtSize(l, 8.3), y: H - 471.5 - i * 10, size: 8.3, font: popB });
        });
      } else {
        var fi = a.im.firma; p.drawImage(fi, { x: 1250 * 72 / 130, y: H - 876 * 72 / 130, width: 92 * 72 / 130, height: 40 * 72 / 130 });
      }

      /* Intención */
      var q = ajustar(limpiar(pie, cool), cool, 10.14, 262, 2, 7);
      if (!q.cabe) avisos.push(rotulo + ": la intención no cabe");
      var y0 = H - (q.r.length === 1 ? 543 : 536);
      q.r.forEach(function (l, i) { p.drawText(l, { x: 478.5, y: y0 - i * 13, size: q.tam, font: cool, xSkew: L.degrees(0), ySkew: L.degrees(ITALICA) }); });
      if (icono === "corona") p.drawImage(a.im["corona-chica"], { x: 778 * 72 / 130, y: H - 999 * 72 / 130, width: 72 * 72 / 130, height: 69 * 72 / 130 });
      else p.drawImage(a.im[icono + "-chico"], { x: 432, y: H - 553, width: 36, height: 36 });
      return s;
    }

    var tams = [];
    tams.push(hoja("2027", "ico-2027", datos.carta2027.parrafos, "Mi palabra para 2027: " + datos.palabra, datos.carta2027.firma));
    datos.meses.forEach(function (m, i) {
      var t = m.intencion.trim();
      tams.push(hoja(MESES[i].toUpperCase(), i ? "ico-" + MESES[i] : "corona", m.parrafos, MESES[i].toUpperCase() + ": " + (datos.nombre && t.indexOf(datos.nombre) === 0 ? t : t.charAt(0).toLowerCase() + t.slice(1))));
    });
    doc.setTitle("Mis cartas 2027");
    return { bytes: await doc.save(), avisos: avisos, tams: tams };
  }

  async function calendario(L, fk, cargar, datos) {
    var W = 612, H = 792, avisos = [];
    var a = await abrir(L, fk, cargar, ["Montserrat-Medium", "Montserrat-SemiBold", "Montserrat-ExtraBold"], ["fondo-calendario"]);
    var med = a.f["Montserrat-Medium"], semi = a.f["Montserrat-SemiBold"], xb = a.f["Montserrat-ExtraBold"];
    var p = a.doc.addPage([W, H]);
    p.drawImage(a.im["fondo-calendario"], { x: 0, y: 0, width: W, height: H });
    function centro(t, cx, y, tam, f, color) { p.drawText(t, { x: cx - f.widthOfTextAtSize(t, tam) / 2, y: H - y, size: tam, font: f, color: color }); }
    function caja(x, y, w, h, r, op) {
      var d = "M" + r + " 0H" + (w - r) + "Q" + w + " 0 " + w + " " + r + "V" + (h - r) + "Q" + w + " " + h + " " + (w - r) + " " + h + "H" + r + "Q0 " + h + " 0 " + (h - r) + "V" + r + "Q0 0 " + r + " 0Z";
      op.x = x; op.y = H - y; p.drawSvgPath(d, op);
    }
    var gris = L.rgb(.1, .1, .1);
    if (datos.palabra) {
      var lema = "La palabra de " + limpiar(datos.nombre, semi) + ": " + limpiar(datos.palabra, semi).toUpperCase();
      var tl = 9.5; while (xb.widthOfTextAtSize(lema, tl) > 330 && tl > 6) tl -= .2;
      centro(lema, 310, 173, tl, xb, gris);
    }
    var XS = [39.8, 220.8, 401], YS = [185.2, 317, 459, 600.7], HS = [123.3, 132.5, 132.5, 122.5];
    for (var i = 0; i < 12; i++) {
      var x = XS[i % 3], f = Math.floor(i / 3), y = YS[f], w = 171.6, cx = x + w / 2;
      caja(x, y, w, HS[f], 9, { color: L.rgb(1, 1, 1), borderColor: L.rgb(.58, .58, .58), borderWidth: .8 });
      centro(MESES[i].toUpperCase(), cx, y + 15.3, 8.91, xb);
      caja(x + 8.8, y + 21.5, 154, 32.6, 5, { color: L.rgb(.922, .922, .922) });
      var q = ajustar(limpiar(datos.meses[i].intencion, semi), semi, 6.13, 144, 3, 4.6);
      if (!q.cabe) avisos.push(MESES[i] + ": la intención no cabe en el calendario");
      var alto = (q.r.length - 1) * 8.3, yi = y + 21.5 + 16.3 - alto / 2 + 2.2;
      q.r.forEach(function (l, k) { centro(l, cx, yi + k * 8.3, q.tam, semi); });
      "LMXJVSD".split("").forEach(function (d, k) { centro(d, x + 19.9 + k * 22, y + 66.7, 6.6, xb); });
      var col = (new Date(Date.UTC(2027, i, 1)).getUTCDay() + 6) % 7, dias = new Date(Date.UTC(2027, i + 1, 0)).getUTCDate();
      for (var d = 1; d <= dias; d++) { var c = col + d - 1; centro(String(d), x + 19.9 + (c % 7) * 22, y + 76.6 + Math.floor(c / 7) * 9.7, 6.7, med); }
    }
    a.doc.setTitle("Mi calendario 2027");
    return { bytes: await a.doc.save(), avisos: avisos };
  }

  var api = { cartas: cartas, calendario: calendario, MESES: MESES };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.CartasPDF = api;
})(typeof self !== "undefined" ? self : this);
