/* ============================================================
   CONFIGURACIÓN — Todo lo que se edita vive en este archivo.
   ============================================================ */
window.FTN_CONFIG = {
  /* --- Meta Pixel ---------------------------------------------------
     Pixel ID (solo números, como string).
     Si queda vacío, el pixel NO se carga y verás un aviso
     en la consola del navegador. */
  metaPixelId: "1645815772229731",

  /* --- TikTok Pixel ----------------------------------------------
     Solo se carga en las landings de músculo (js/tiktok.js).
     Si queda vacío, no se carga. */
  tiktokPixelId: "D3U0UR3C77U1N95E9TK0",

  /* --- Microsoft Clarity --------------------------------------------
     Si queda vacío, Clarity no se carga. */
  clarityId: "z0ap4jmgnc",

  /* --- Checkout -----------------------------------------------------
     URLs a las que mandan los botones de compra.
     Si un plan tiene url vacía (""), su tarjeta se oculta sola. */
  checkout: {
    trimestral: {
      url: "https://pay.hotmart.com/T76408466K?checkoutMode=10&off=eg1lsunr&src=meta",
      nombre: "Reto 2% - Suscripción Trimestral",
      precio: 1197,
      moneda: "MXN",
    },
    mensual: {
      url: "",
      nombre: "Reto 2% - Suscripción Mensual",
      precio: 599,
      moneda: "MXN",
    },
  },

  /* El video de /reto-vsl es un embed de Vimeo en el HTML de esa pagina. */

  /* Checkout de /reto-vsl. Un plan sin url oculta su tarjeta. */
  checkoutVsl: {
    unico: {
      url: "https://pay.hotmart.com/T76408466K?checkoutMode=10&off=eg1lsunr&src=meta",
      nombre: "Reto 2% - Suscripcion Trimestral",
      precio: 1197,
      moneda: "MXN",
    },
    mensual: {
      url: "",
      nombre: "Reto 2% - Plan Full Mensual",
      precio: 599,
      moneda: "MXN",
    },
  },

  /* --- Reto Más Músculo, Menos Grasa (/reto-mas-musculo, /musculo-v5, v6) ---
     videoUrl: YouTube, Vimeo o un .mp4 directo.

     Canales: cada landing se abre con ?src=meta (o /reto-mas-musculo/meta)
     y el canal viaja hasta Hotmart como &src=meta en la URL del checkout,
     para que en Hotmart se vea de dónde vino cada venta. Si la página se
     abre sin canal, el checkout va sin src. Los eventos de Meta también
     llevan el canal en el parámetro "canal". */
  musculo: {
    videoUrl: "",
    canales: ["meta", "influencer", "instagram", "email", "whatsapp"],
    /* Personas que reparten su propio link: /reto-mas-musculo/<Nombre>.
       Funcionan igual que un canal, con dos diferencias: el src que
       viaja a Hotmart conserva las mayusculas tal como las pidio
       Hotmart, y la landing saluda con su nombre. La llave va en
       minusculas porque la URL se lee sin distinguir mayusculas.
       Para dar de alta a alguien mas, agrega un renglon aqui. */
    personas: {
      daninajera: { src: "DaniNajera", nombre: "Dani N\u00e1jera" },
      alerivera:  { src: "AleRivera",  nombre: "Ale Rivera" }
    },
    /* Cierre de inscripciones de todas las /reto-mas-musculo (madre, -m,
       -t y -dos): reloj grande en rojo arriba de los precios y barra fija
       abajo que se esconde al llegar a ellos. Lunes 5 oct 2026, 11:59 PM
       CDMX (UTC-6). Cuando pasa, los dos desaparecen solos. */
    cierreISO: "2026-10-06T05:59:00Z",
    /* Por qué hoy los regalos son gratis. Uno por día, con fecha de CDMX.
       Sale arriba de "Te ahorras $600" en -m, -t y -dos:
         "🐰 Hoy tus regalos son gratis por el Día Mundial del Conejo"
       El motivo va con su artículo ("el ...") porque se pega después de
       "por". Un día sin renglón sale con el texto de siempre. */
    motivos: {
      "2026-09-26": { emoji: "🐰", motivo: "el Día Mundial del Conejo" },
      "2026-09-27": { emoji: "🎂", motivo: "el aniversario de Google" },
      "2026-09-28": { emoji: "📚", motivo: "el Día Internacional del Acceso Universal a la Información" },
      "2026-09-29": { emoji: "🥕", motivo: "el Día Internacional de la Pérdida y el Desperdicio de Alimentos" },
      "2026-09-30": { emoji: "🎙️", motivo: "el Día Internacional del Podcast" },
      "2026-10-01": { emoji: "☕", motivo: "el Día Internacional del Café" },
      "2026-10-02": { emoji: "😁", motivo: "el Día Mundial de la Sonrisa" },
      "2026-10-03": { emoji: "🥤", motivo: "el Día Mundial del Smoothie" },
      "2026-10-04": { emoji: "🌳", motivo: "el Día de las Actividades al Aire Libre" }
    },
    /* Los dos tickets, cada uno con su oferta de Hotmart (off= y bid=).
       El &src=<canal> se agrega solo en js/musculo.js. */
    checkout: {
      mensual: {
        url: "https://pay.hotmart.com/T76408466K?off=6foo9x9h&checkoutMode=10&bid=1789422390667",
        nombre: "Reto Mas Musculo - Mensual", precio: 599
      },
      trimestral: {
        url: "https://pay.hotmart.com/T76408466K?off=39iewqaz&checkoutMode=10&bid=1789422393380",
        nombre: "Reto Mas Musculo - Trimestral", precio: 1197
      }
    }
  },

  /* --- Reto 4x4 (/reto4por4) y Pilates x Strength (/retopilatesxstrength) ---
     Mismo producto, dos puertas de entrada. Cada landing lee su bloque por
     su data-variante. Un plan sin url: el botón baja a #oferta y no manda a
     ningún lado. El canal (?src=meta o /reto4por4/meta) viaja a Hotmart como
     &src=<srcPrefijo><canal>: /reto4por4/meta → &src=4por4-meta. Un reto con
     su propia lista `canales` no usa la de musculo. Sin canal, la URL va tal
     cual, sin src.
     cierreISO: cierre de inscripciones, 1 nov 23:59 CDMX (UTC-6). El reloj
     de cierre solo aparece cuando faltan 7 días o menos. */
  retos: {
    reto4por4: {
      nombre: "Reto 4x4",
      /* El 4x4 arranca el 9 nov: cierra el 8 nov 23:59 CDMX */
      cierreISO: "2026-11-09T05:59:00Z",
      /* brenvita.shop/reto4por4/meta · /influencer · /mail · /customersuccess · /whatsapp */
      canales: ["meta", "influencer", "mail", "customersuccess", "whatsapp", "daninajera"],
      srcPrefijo: "4por4-",
      /* Sin canal (/reto4por4 a secas) el checkout va con &src=4por4-organico */
      canalDefault: "organico",
      /* Afiliadas: su canal manda a Hotmart con su propio src, sin el prefijo.
         brenvita.shop/reto4por4/daninajera → &src=afiliada-DaniNajera */
      srcPorCanal: { daninajera: "afiliada-DaniNajera" },
      checkout: {
        mensual:    { url: "https://pay.hotmart.com/U108131451I?off=sd2kwaky&checkoutMode=10&bid=1792618439138", nombre: "Reto 4x4 - Mensual",    precio: 599 },
        trimestral: { url: "https://pay.hotmart.com/K108133844H?off=wpa6cngw&checkoutMode=10&bid=1792618048788", nombre: "Reto 4x4 - Trimestral", precio: 1197 }
      }
    },
    /* /reto4por4-v2: landing nueva del mismo reto (más corta, estancamiento,
       video 4:5 con la voz de Bren). Mismos canales, links de Hotmart y src
       que /reto4por4: brenvita.shop/reto4por4-v2/meta → &src=4por4-meta.
       BFIT: /reto4por4-v2/bfit enseña el logo de BFIT y una sola tarjeta,
       checkout.bfit (mensual a $100 el primer mes y luego $599, oferta propia
       de Hotmart), con &src=4por4-bfit. */
    /* Gran Fin: FTN Training a $197 (antes $399), solo hasta el lunes 30 nov
       23:59 CDMX. Todo el tráfico va con src granfin-influencer. */
    "gran-fin": {
      nombre: "Gran Fin · FTN Training",
      cierreISO: "2026-12-01T05:59:00Z",
      relojDias: 31,
      canales: ["influencer"],
      srcPrefijo: "granfin-",
      canalDefault: "influencer",
      checkout: {
        training: { url: "https://pay.hotmart.com/T76408466K?off=1p89dgxj&checkoutMode=10&bid=1794765355871", nombre: "FTN Training - Gran Fin", precio: 197 }
      }
    },
    /* Black Friday FTN (/black-friday): plan trimestral a $997 (antes $1,797)
       con Reto 4x4 + Reto Reset + Reto 2% de regalo.
       PENDIENTE: pegar en checkout.trimestral.url la oferta de Hotmart de
       $997. Mientras esté vacía, los botones solo bajan a #oferta. En esa
       oferta de Hotmart, la página de gracias es brenvita.shop/black-friday/gracias.
       cierreISO: lunes 30 nov 23:59 CDMX (UTC-6); cámbialo si el Black Friday
       cierra otro día. Al vencer, la barra roja y el reloj se esconden solos.
       brenvita.shop/black-friday-meta → &src=blackfriday-meta. */
    "black-friday": {
      nombre: "Black Friday FTN · Trimestral",
      cierreISO: "2026-12-01T05:59:00Z",
      relojDias: 31,
      canales: ["meta", "influencer", "instagram", "email", "mail", "whatsapp", "customerservice", "customersuccess", "regresoacasa"],
      srcPrefijo: "blackfriday-",
      /* /black-friday-regresoacasa: exalumnas. Oferta propia en Hotmart
         (misma de $997, con el kit de 8 recetarios de regalo). */
      checkoutPorCanal: {
        regresoacasa: {
          trimestral: { url: "https://pay.hotmart.com/K108133844H?off=h9n7h44s&checkoutMode=10&bid=1795800424359", nombre: "Black Friday FTN - Trimestral (Regreso a casa)", precio: 997 }
        }
      },
      canalDefault: "organico",
      checkout: {
        trimestral: { url: "https://pay.hotmart.com/K108133844H?off=9u7alwqu&checkoutMode=10&bid=1795127495658", nombre: "Black Friday FTN - Trimestral", precio: 997 },
        /* Anual a mitad de precio: 12 x $599 = $7,188, entre 2 = $3,594. */
        anual:      { url: "https://pay.hotmart.com/N108576331V?off=fxraf48v&checkoutMode=10&bid=1795127345156", nombre: "Black Friday FTN - Anual", precio: 3594 }
      }
    },
    "reto4por4-v2": {
      nombre: "Reto 4x4",
      cierreISO: "2026-11-09T05:59:00Z",
      canales: ["meta", "influencer", "instagram", "mail", "customersuccess", "whatsapp", "daninajera", "bfit"],
      srcPrefijo: "4por4-",
      canalDefault: "organico",
      srcPorCanal: { daninajera: "afiliada-DaniNajera" },
      checkout: {
        mensual:    { url: "https://pay.hotmart.com/U108131451I?off=sd2kwaky&checkoutMode=10&bid=1792618439138", nombre: "Reto 4x4 - Mensual",    precio: 599 },
        trimestral: { url: "https://pay.hotmart.com/K108133844H?off=wpa6cngw&checkoutMode=10&bid=1792618048788", nombre: "Reto 4x4 - Trimestral", precio: 1197 },
        bfit:       { url: "https://pay.hotmart.com/T76408466K?off=juyjcchk&checkoutMode=10&bid=1793288248105", nombre: "Reto 4x4 - Mensual BFIT", precio: 100 }
      }
    },
    retopilatesxstrength: {
      nombre: "Reto Pilates x Strength",
      cierreISO: "2026-11-02T05:59:00Z",
      /* brenvita.shop/retopilatesxstrength/meta → &src=pilates-meta.
         Para otro canal, agrégalo aquí (y en vercel.json si no está). */
      canales: ["meta"],
      srcPrefijo: "pilates-",
      canalDefault: "organico",
      checkout: {
        mensual:    { url: "https://pay.hotmart.com/U108131451I?off=sd2kwaky&checkoutMode=10&bid=1792618439138", nombre: "Pilates x Strength - Mensual",    precio: 599 },
        trimestral: { url: "https://pay.hotmart.com/K108133844H?off=wpa6cngw&checkoutMode=10&bid=1792618048788", nombre: "Pilates x Strength - Trimestral", precio: 1197 }
      }
    }
  },

  /* --- MiniReto: Del Consultorio a Redes Sociales (/minireto) ---------
     Reto de 3 días en vivo para profesionales de la salud. Todo lo que
     cambia de edición a edición vive aquí:
       - checkout.url vacía: los botones bajan a la oferta y no mandan
         a ningún lado (no hay enlace muerto).
       - precio: solo para el value de los eventos de Meta; el $197
         visible está escrito en el HTML.
       - fechaTexto/horaTexto vacíos: el bloque de fecha se oculta.
     Canales: cada uno tiene su página y su link de pago con su src.
       brenvita.shop/minireto/meta        → checkout.canales.meta
       brenvita.shop/minireto/influencer  → checkout.canales.influencer
       brenvita.shop/minireto/mail        → checkout.canales.email (mail = email)
     (también sirve ?src=meta). Un canal sin link propio (instagram, email,
     whatsapp) usa checkout.url + &src=<canal>. Sin canal: checkout.url
     tal cual, sin src.
     Aliados (minireto.aliados): /minireto/<canal> muestra el logo del
     aliado arriba del hero. Mientras no pase venceISO, además enseña su
     precio preferencial (precioAntes tachado), un reloj hasta venceISO y
     paga con aliado.checkout. Al vencer, la página vuelve sola al precio
     normal. Sin aliado.checkout el botón no manda a ningún lado: hace
     falta la oferta de Hotmart con ese precio. */
  minireto: {
    canales: ["meta", "influencer", "instagram", "email", "whatsapp", "global-university"],
    aliados: {
      "global-university": {
        precio: 100,
        precioAntes: 297,
        /* 5 de nov, 23:59 CDMX (UTC-6) */
        venceISO: "2026-11-06T05:59:00Z",
        /* Oferta normal + cupón GlobalUniversity de Hotmart */
        checkout: "https://pay.hotmart.com/R107964739Y?off=v55rexas&checkoutMode=10&offDiscount=GlobalUniversity&src=globaluniversity"
      }
    },
    fechaTexto: "9, 10 y 11 de noviembre",
    horaTexto: "10:00 AM, hora Ciudad de México",
    /* Inicio del día 1 en UTC, para la cuenta regresiva "Iniciamos en":
       lunes 9 de nov, 10:00 CDMX (UTC-6). Cuando pasa, el reloj se oculta solo. */
    inicioISO: "2026-11-09T16:00:00Z",
    /* Cierre de inscripciones: domingo 8 nov, 11:59 PM CDMX (= 9 nov 05:59 UTC).
       Lo usa js/cierre.js en /minireto y /minireto-v2: banda roja arriba y
       relojes "Cerramos inscripciones en". Al vencer se esconden solos. */
    cierreISO: "2026-11-09T05:59:59Z",
    checkout: {
      url: "https://pay.hotmart.com/R107964739Y?off=v55rexas&checkoutMode=10",
      canales: {
        meta:       "https://pay.hotmart.com/R107964739Y?off=v55rexas&checkoutMode=10&src=meta",
        influencer: "https://pay.hotmart.com/R107964739Y?off=v55rexas&checkoutMode=10&src=influencer",
        email:      "https://pay.hotmart.com/R107964739Y?off=v55rexas&checkoutMode=10&src=email",
        "global-university": "https://pay.hotmart.com/R107964739Y?off=v55rexas&checkoutMode=10&src=globaluniversity"
      },
      nombre: "MiniReto - Del Consultorio a Redes Sociales", precio: 197, moneda: "MXN"
    }
  },

  /* --- MiniReto V2 (/minireto-v2), segunda apertura ----------------------
     Tras el reto del 9-11 nov: grabaciones de los 3 días + 3 sesiones en vivo
     de preguntas y revisión de tarea (mar 17, mié 18 y jue 19 de nov, 7:00 PM
     CDMX). $297 MXN. Canales: /minireto-v2/meta y /minireto-v2/influencer
     (o ?src=). La página lee este bloque por <body data-config="miniretoV2">. */
  miniretoV2: {
    fechaTexto: "martes 17, miércoles 18 y jueves 19 de noviembre",
    horaTexto: "7:00 PM, hora Ciudad de México",
    /* Primera sesión en vivo: mar 17 nov, 19:00 CDMX (UTC-6) */
    inicioISO: "2026-11-18T01:00:00Z",
    /* Cierre de inscripciones: lunes 16 nov, 11:59 PM CDMX (= 17 nov 05:59 UTC) */
    cierreISO: "2026-11-17T05:59:59Z",
    checkout: {
      url: "https://pay.hotmart.com/R107964739Y?off=7p1ibtwh&checkoutMode=10&bid=1794509928283",
      canales: {
        meta:       "https://pay.hotmart.com/R107964739Y?off=7p1ibtwh&checkoutMode=10&bid=1794509928283&src=meta",
        influencer: "https://pay.hotmart.com/R107964739Y?off=7p1ibtwh&checkoutMode=10&bid=1794509928283&src=influencer"
      },
      nombre: "MiniReto V2 - Grabaciones + 3 sesiones en vivo", precio: 297, moneda: "MXN"
    }
  },

  /* --- Masterclass (/masterclass) ------------------------------------
     Webinar de venta directa con Ale Rivera. Toda la fecha del evento se
     edita aqui: la landing, la pagina de oferta y la cuenta regresiva
     leen de estos campos. */
  masterclass: {
    fechaTexto: "Miércoles 30 de septiembre",
    horaTexto: "7:00 PM, hora CDMX",
    /* Inicio del webinar en UTC: 30 sep 2026, 19:00 CDMX (UTC-6). */
    inicioISO: "2026-10-01T01:00:00Z",
    /* Cierre de carrito: domingo 27 sep, 23:59 CDMX. */
    cierreISO: "2026-09-28T05:59:00Z",

    /* El formulario de registro vive en la plataforma de Healthyvita y se
       embebe con un iframe: asi es ella la que guarda el registro y la
       que manda el correo de confirmacion. Si algun dia cambia, se
       cambia aqui nada mas.
       Debajo del iframe queda un enlace a la misma URL, por si el
       navegador bloquea el embebido. */
    formUrl: "https://mptrack.healthyvita.mx/form?am=43289&fid=64051&host=true",
    /* Hay dos maneras de captar el registro y esta linea decide cual sale:
         "iframe" · el formulario embebido de Mailvio. Es lo que esta vivo.
                    No se le puede tocar el diseno: vive en otro dominio.
         "propio" · nuestro formulario, con nuestra tipografia, nuestros
                    colores y el campo de WhatsApp. Pega a /api/registro,
                    que es quien habla con Mailvio con la llave guardada
                    del lado del servidor.
       Para pasar a "propio" hacen falta las tres variables de entorno en
       Vercel: MAILVIO_ENDPOINT, MAILVIO_TOKEN y MAILVIO_LISTA. Mientras
       no esten, dejalo en "iframe" o los registros se pierden. */
    formModo: "propio",
    /* Alto del iframe. El formulario de Mailvio con dos campos mide unos
       190px; si le agregas el campo de WhatsApp, subelo a ~260. */
    formAlto: 200,
    /* El registro es de doble confirmacion, asi que son dos paginas:
       - gracias: cae aqui al mandar el formulario. Dice que revise su
         correo. Aqui se dispara el Lead de Meta.
       - confirmacion: cae aqui al dar clic en el correo. Ya quedo
         registrada. Aqui se dispara CompleteRegistration.
       En el opt-in no se dispara ninguno de los dos, a proposito. */
    /* Grupo de WhatsApp al que entra quien ya confirmo su registro. Si se
       deja vacio, el boton no aparece (no se pinta un enlace muerto). */
    grupoWhatsapp: "https://chat.whatsapp.com/GgNAnoC8ySO2OaGupyz9QY",
    /* Donde cuenta el registro completo:
         "boton"  · cuando le pican a "Unirme al grupo de WhatsApp"
         "pagina" · nada mas abrir /masterclass-confirmacion
       El boton mide un registro mas exigente (confirmo el correo Y entro
       al grupo), pero deja fuera a quien confirma y no entra al grupo.
       Se cambia esta linea y ya. */
    eventoRegistro: "boton",
    gracias: "/masterclass-gracias",
    confirmacion: "/masterclass-confirmacion",

    /* El correo de confirmacion que le va a llegar. La pagina de gracias
       lo muestra tal cual para que lo reconozca en su bandeja. */
    correo: {
      remitente: "Bren de FTN",
      direccion: "bren@healthyvita.mx",
      asunto: "Te falta un paso para registrarte a la MasterClass."
    },


    /* Video de bienvenida de Ale en la pagina de confirmacion.
       YouTube, Vimeo o un .mp4 directo. Vacio = se ve el hueco. */
    videoBienvenida: "",

    /* La oferta que se abre DENTRO del webinar. Los precios de arriba no
       se muestran en la landing de registro a proposito. */
    checkout: {
      anual:   { url: "", nombre: "FTN Anual - Masterclass", precio: 3696 },
      mensual: { url: "", nombre: "FTN Mensual",             precio: 599  }
    },
    /* 12 meses al precio publico de $599. Es el ancla del anual. */
    anclaAnual: 7188,
    /* Cupos de la mentoria 1 a 1 con Ale. */
    cuposMentoria: 10
  },

  /* --- Fechas -------------------------------------------------------
     Deadline del regalo: 16 de agosto 2026, 11:59 PM CDMX (UTC-6).
     Si ya pasó, el countdown y el aviso rojo se ocultan solos. */
  deadlineRegalo: "2026-08-17T05:59:00Z",

  /* --- Posadas Fest (/posadas-fest) · gratis, 14 a 16 dic 2026, 7 p. m. CDMX
     El formulario de la landing guarda en /api/registro (evento "posadas"),
     que lo manda al formulario de Mailvio "Registro Posadas Fest" (la URL
     vive en api/registro.js → FORM_POSADAS), y luego lleva a
     /posadas-fest/gracias, donde esta el boton al grupo de WhatsApp.
     Eventos: PageView en las dos paginas, Lead al cargar la de gracias y
     CompleteRegistration al picar "Entrar al grupo de WhatsApp".
     inicioISO: lunes 14 dic, 7 p. m. CDMX. De ahi sale la cuenta regresiva.
     Canales: /posadas-fest/meta o ?src=meta; viajan en el registro. */
  posadas: {
    /* Link del grupo de WhatsApp. Sale en el boton de /posadas-fest/gracias.
       Vacio = el boton abre el WhatsApp de abajo pidiendo el grupo. */
    grupoWhatsapp: "https://chat.whatsapp.com/JnchlN7hLQE8o88qHoAHij",
    gracias: "/posadas-fest/gracias",
    inicioISO: "2026-12-15T01:00:00Z" /* lunes 14 dic, 7 p. m. CDMX */,
    canales: ["meta", "influencer", "instagram", "email", "mail", "whatsapp", "customersuccess", "tiktok", "facebook"],
  },

  /* --- WhatsApp ----------------------------------------------------- */
  whatsapp: "https://api.whatsapp.com/send?phone=5214491440238",

  /* --- Imágenes ------------------------------------------------------
     Pega la URL de cada imagen. Si una queda vacía (""), ese bloque
     se oculta solo y la página sigue funcionando. */
  imagenes: {
    logo: "",
    /* Versiones optimizadas (webp, ~90% más ligeras) de las originales
       en el S3 de FTN (bren_landings/hero_banner_two.png, etc.) */
    banner: "/assets/hero-banner.webp",
    /* Mockup del producto (pantallas + menú + lista): se muestra
       arriba de "Esto recibes al unirte al Reto 2%". */
    mockup: "/assets/mockup.webp",
    /* Una sola imagen con TODAS las transformaciones (el grid 3x3).
       Si tiene URL, se usa en lugar de las fotos individuales de abajo. */
    cambiosGrid: "/assets/transformaciones.webp",
    /* Logo de Reto 2% para el hero de /reto-vsl. Vacio = se usa el texto. */
    logoReto2: "/assets/logo-reto-2.svg",
    /* Fotos de Emma en /reto-vsl (antes / después). Vacías = se oculta el par. */
    emmaAntes: "/assets/historia-antes.webp",
    emmaDespues: "/assets/historia-despues.webp",
    chatRecibido: "",
    chatEnviado: "",
    bren: "",
    cambios: [
      { url: "", alt: "Mamá de 3 hijos, trabaja más de 8 horas" },
      { url: "", alt: "Casada y trabaja tiempo completo en una oficina" },
      { url: "", alt: "Mamá soltera de un bebé y emprendedora" },
      { url: "", alt: "Profesionista con agenda apretada y dos adolescentes" },
      { url: "", alt: "Muchas reuniones y poco tiempo para ella" },
      { url: "", alt: "Más de 40 y dos negocios propios" },
    ],
  },
};

/* --- RESET 2027 (/reset, /reset-hormonas, /reset-35) ----------------
   Una sola oferta, una landing por dolor: precio, links y regalo se cambian
   UNA vez aquí y salen en todas. Un plan sin precio o sin url no se muestra.
     notaPlan      lo que va bajo el precio
     porDia        tope del precio diario que sale en grande ("Menos de $20 al día")
     cierreISO     fin del regalo de 3 semanas, en UTC. Domingo 20 dic 2026,
                   11:59:59 p. m. CDMX = 21 dic 05:59:59Z. Al vencer, el regalo,
                   el reloj y sus botones se quitan solos; la venta sigue abierta.
                   Si cambias la fecha, revisa los textos "este domingo".
   Precios leídos del checkout de Hotmart el 15 dic 2026 ($599 y $3,593.99).
   Meta va a la URL limpia (desde el 17 dic 2026): /reset → &src=reset-meta ·
   /reset-hormonas → &src=reset-hormonas-meta · /reset-35 → &src=reset-35-meta.
   Ya no hay /meta: vercel.json las manda a la URL limpia. Los otros canales
   (/reset/influencer, /reset/posadas-fest…) siguen con su propio src. */
(function (retos) {
  var oferta = {
    cierreISO: "2026-12-21T05:59:59Z",
    canales: ["influencer", "instagram", "email", "mail", "whatsapp", "customersuccess", "tiktok"],
    canalDefault: "meta",
    /* El clic al botón de compra sale como AddToCart: el InitiateCheckout
       lo manda Hotmart al cargar el pago (antes salía dos veces). */
    eventoClic: "AddToCart",
    checkout: {
      anual:   { url: "https://pay.hotmart.com/N108576331V?off=s6isfwtr&checkoutMode=10&bid=1797034935986", nombre: "Reto Reset 2027 - Anual", precio: 3594, porDia: 10, notaPlan: "Un solo pago: 6 meses pagados y 6 de regalo" },
      mensual: { url: "https://pay.hotmart.com/U108131451I?off=s7gy163u&checkoutMode=10&bid=1797034680816", nombre: "Reto Reset 2027 - Mensual", precio: 599, porDia: 20, notaPlan: "Tu primera mensualidad empieza a correr el 11 de enero" }
    }
  };
  function landing(nombre, prefijo) {
    return Object.assign({}, oferta, { nombre: nombre, srcPrefijo: prefijo });
  }
  retos["reset"] = landing("Reto Reset 2027", "reset-");
  /* Solo /reset: también /customerservice, /ftnsocialmedia y /posadas-fest */
  /* "ebooks" y "premio" salen de la dirección /reset-ebooks y /reset-premio: el pago va con src=reset-ebooks y src=reset-premio */
  retos["reset"].canales = oferta.canales.concat("customerservice", "ftnsocialmedia", "posadas-fest", "vision-board", "vision-board-influencer", "ebooks", "premio");
  /* Quien llega del vision board (/vision-board y /vision-board/influencer): el src va tal cual, sin el prefijo reset- */
  retos["reset"].srcPorCanal = { "vision-board": "vision-board", "vision-board-influencer": "vision-board-influencer" };
  retos["reset-hormonas"] = landing("Reto Reset 2027 · Hormonas", "reset-hormonas-");
  retos["reset-35"] = landing("Reto Reset 2027 · Más de 35", "reset-35-");
  /* Landing 4 (22 dic 2026): mismo dolor hormonal, versión corta con titulares de curiosidad. src: hormonas-meta, hormonas-influencer… */
  retos["hormonas"] = landing("Reto Reset 2027 · Hormonas corta", "hormonas-");
  /* Solo /hormonas: /hormonas/regresoacasa (exalumnas). A Hotmart llega &src=comeback */
  retos["hormonas"].canales = oferta.canales.concat("regresoacasa");
  retos["hormonas"].srcPorCanal = { regresoacasa: "comeback" };
  /* Pruebas de diseño de la landing 4: test que se palomea y carta de Bren. src: hormonas-test-meta, hormonas-carta-meta… */
  retos["hormonas-test"] = landing("Reto Reset 2027 · Hormonas test", "hormonas-test-");
  retos["hormonas-carta"] = landing("Reto Reset 2027 · Hormonas carta", "hormonas-carta-");
  /* Quiz de inflamación (/quiz-inflamacion): 13 preguntas y al final los mismos planes. src: quiz-inflamacion-meta, quiz-inflamacion-influencer… */
  retos["quiz-inflamacion"] = landing("Reto Reset 2027 · Quiz inflamación", "quiz-inflamacion-");
  /* Versión influencer: brenvita.shop/quiz-inflamacion/influencer. A Hotmart llega &src=quiz-influencer */
  retos["quiz-inflamacion"].srcPorCanal = { influencer: "quiz-influencer" };
})(window.FTN_CONFIG.retos);

/* --- ENTRENOS DE EBOOK (/entreno-gluteologia, /entreno-abdominologia, /entreno-upperologia)
   Entreno gratis por comprar el ebook + FTN Training: $300 el primer mes, luego $399.
     checkoutTraining  PENDIENTE: oferta de Hotmart de $300 el primer mes y $399 después.
                       Mientras esté vacía, los botones se quedan en la oferta.
     videoUrl          YouTube, Vimeo o .mp4. Vacío = espacio achurado.
   A Hotmart llega &src=entreno-gluteologia, &src=entreno-abdominologia, etc. */
(function (retos) {
  var checkoutTraining = "";
  var videos = {
    gluteologia: "",
    abdominologia: "",
    upperologia: ""
  };
  Object.keys(videos).forEach(function (ebook) {
    retos["entreno-" + ebook] = {
      nombre: "FTN Training · Entreno " + ebook,
      videoUrl: videos[ebook],
      canales: [],
      canalDefault: ebook,
      srcPrefijo: "entreno-",
      checkout: { training: { url: checkoutTraining, nombre: "FTN Training - Primer mes ebook", precio: 300 } }
    };
  });
})(window.FTN_CONFIG.retos);
