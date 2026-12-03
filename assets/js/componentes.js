/* =========================================================
   Componentes compartilhados: menu, rodapé, Meta Pixel,
   formulário da lista de espera e CTA flutuante.
   Usado em todas as páginas.
   ========================================================= */
(function () {
  "use strict";
  var S = window.SITE || {};
  var doc = document;
  doc.documentElement.classList.add("js");

  /* ---------- Utilidades ---------- */
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ehHome() {
    var p = location.pathname;
    return p === "/" || /\/index\.html?$/.test(p) || p === "";
  }
  // Na home os links são âncoras puras; nas outras páginas apontam para a home
  function ancora(id) { return (ehHome() ? "" : "/") + "#" + id; }

  /* ---------- Logo (SVG inline) ---------- */
  function logoSvg(branco) {
    if (branco) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
        '<rect x="6" y="4" width="20" height="25" rx="4" fill="#fff" opacity=".4"/>' +
        '<rect x="12" y="7" width="20" height="25" rx="4" fill="#fff" opacity=".65"/>' +
        '<rect x="18" y="10" width="20" height="25" rx="4" fill="#fff"/>' +
        '<circle cx="22" cy="42" r="2.2" fill="#fff"/><circle cx="28" cy="42" r="2.2" fill="#fff" opacity=".5"/><circle cx="34" cy="42" r="2.2" fill="#fff" opacity=".5"/></svg>';
    }
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="mc-dg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".25" stop-color="#FA7E1E"/><stop offset=".5" stop-color="#D62976"/><stop offset=".75" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs>' +
      '<rect x="6" y="4" width="20" height="25" rx="4" fill="#4F5BD5"/>' +
      '<rect x="12" y="7" width="20" height="25" rx="4" fill="#962FBF"/>' +
      '<rect x="18" y="10" width="20" height="25" rx="4" fill="url(#mc-dg)"/>' +
      '<circle cx="22" cy="42" r="2.2" fill="currentColor"/><circle cx="28" cy="42" r="2.2" fill="currentColor" opacity=".35"/><circle cx="34" cy="42" r="2.2" fill="currentColor" opacity=".35"/></svg>';
  }
  window.mcLogoSvg = logoSvg;

  var LINKS = [
    ["como-funciona", "Como funciona"],
    ["recursos", "Recursos"],
    ["para-quem", "Para quem é"],
    ["planos", "Planos"],
    ["perguntas", "Perguntas"]
  ];

  /* ---------- Menu ---------- */
  function montarMenu() {
    var alvo = doc.querySelector("[data-menu]");
    if (!alvo) return;
    var nav = LINKS.map(function (l) { return '<a href="' + ancora(l[0]) + '">' + l[1] + "</a>"; }).join("");
    alvo.outerHTML =
      '<header class="menu" id="menu">' +
      '<div class="container menu__barra">' +
      '<a class="logo" href="/" aria-label="Máquina de Carrossel, página inicial">' + logoSvg(false) + "<span>Máquina de Carrossel</span></a>" +
      '<nav class="menu__nav" aria-label="Principal">' + nav + "</nav>" +
      '<div class="menu__acoes">' +
      '<a class="menu__entrar" href="' + esc(S.appUrl) + '">Entrar</a>' +
      '<a class="btn btn--primario btn--pequeno" href="' + ancora("planos") + '" data-ver-planos>Ver planos</a>' +
      '<button class="menu__hamburguer" type="button" aria-expanded="false" aria-controls="menu-painel" aria-label="Abrir menu"><span></span></button>' +
      "</div></div>" +
      '<nav class="menu__painel" id="menu-painel" aria-label="Menu" hidden>' + nav +
      '<a href="' + esc(S.appUrl) + '">Entrar</a></nav>' +
      "</header>";

    var menu = doc.getElementById("menu");
    var botao = menu.querySelector(".menu__hamburguer");
    var painel = doc.getElementById("menu-painel");

    function fechar() { painel.hidden = true; botao.setAttribute("aria-expanded", "false"); botao.setAttribute("aria-label", "Abrir menu"); }
    botao.addEventListener("click", function () {
      var abrir = painel.hidden;
      painel.hidden = !abrir;
      botao.setAttribute("aria-expanded", String(abrir));
      botao.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
      if (abrir) menu.classList.add("rolou"); else atualizarFundo();
    });
    painel.addEventListener("click", function (e) { if (e.target.closest("a")) fechar(); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !painel.hidden) { fechar(); botao.focus(); } });

    function atualizarFundo() {
      menu.classList.toggle("rolou", window.scrollY > 8 || !painel.hidden || !ehHome());
    }
    window.addEventListener("scroll", atualizarFundo, { passive: true });
    atualizarFundo();
  }

  /* ---------- Rodapé ---------- */
  function montarRodape() {
    var alvo = doc.querySelector("[data-rodape]");
    if (!alvo) return;
    var nav = LINKS.map(function (l) { return '<li><a href="' + ancora(l[0]) + '">' + l[1] + "</a></li>"; }).join("");
    alvo.outerHTML =
      '<footer class="rodape"><div class="container">' +
      '<div class="rodape__grade">' +
      '<div><a class="logo" href="/" aria-label="Máquina de Carrossel, página inicial">' + logoSvg(true) + "<span>Máquina de Carrossel</span></a>" +
      "<p>Carrosséis automáticos para Instagram no padrão da sua marca.</p></div>" +
      '<nav aria-label="Seções do site"><h2>Navegue</h2><ul>' + nav + "</ul></nav>" +
      '<div><h2>Conta e contato</h2><ul>' +
      '<li><a href="' + esc(S.appUrl) + '">Entrar</a></li>' +
      '<li><a href="' + esc(S.instagram) + '" target="_blank" rel="noopener">Instagram</a></li>' +
      '<li><a href="/privacidade.html">Privacidade</a></li>' +
      '<li><a href="/termos.html">Termos</a></li>' +
      "</ul></div></div>" +
      '<div class="rodape__base"><span>© 2026 Máquina de Carrossel</span><span>Feito para quem posta carrossel todo dia.</span></div>' +
      "</div></footer>";
  }

  /* ---------- Meta Pixel ---------- */
  var pixelAtivo = /^\d{6,20}$/.test(String(S.pixelId || ""));
  if (pixelAtivo) {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, doc, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("init", S.pixelId);
    window.fbq("track", "PageView");
  }
  window.mcTrack = function (evento, dados) {
    if (pixelAtivo && window.fbq) window.fbq("track", evento, dados || {});
  };

  /* ---------- UTMs ---------- */
  var UTM_CHAVES = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  function lerUtms() {
    var salvo = {};
    try { salvo = JSON.parse(sessionStorage.getItem("mc_utms") || "{}") || {}; } catch (e) { salvo = {}; }
    var q = new URLSearchParams(location.search);
    var achou = false, novo = {};
    UTM_CHAVES.forEach(function (k) { var v = q.get(k); if (v) { novo[k] = v.slice(0, 200); achou = true; } });
    if (achou) {
      salvo = novo;
      try { sessionStorage.setItem("mc_utms", JSON.stringify(novo)); } catch (e) { /* sem storage */ }
    }
    return salvo;
  }
  var UTMS = lerUtms();

  /* ---------- Formulário da lista de espera ---------- */
  var PERFIS = [
    ["agencia", "Agência"], ["social_media", "Social media"], ["empresa", "Empresa"],
    ["criador", "Criador de conteúdo"], ["outro", "Outro"]
  ];
  var ERROS_SERVIDOR = {
    nome_invalido: ["nome", "Digite seu nome completo."],
    email_invalido: ["email", "Digite um e-mail válido."],
    whatsapp_invalido: ["whatsapp", "Digite um WhatsApp com DDD."],
    perfil_invalido: ["perfil", "Escolha uma opção."],
    plano_invalido: ["plano", "Escolha um plano da lista."]
  };
  var contador = 0;

  function formatarWhats(v) {
    var d = String(v).replace(/\D/g, "").slice(0, 11);
    if (!d) return "";
    if (d.length <= 2) return "(" + d;
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }

  function opcoesPlano(selecionado) {
    var C = window.CONFIG || { planos: [] };
    var ops = [["", "Ainda não sei"]];
    (C.planos || []).forEach(function (p) { ops.push([p.id, p.nome]); });
    ops.push(["ilimitado", "Ilimitado"], ["creditos", "Créditos avulsos"]);
    return ops.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (o[0] === (selecionado || "") ? " selected" : "") + ">" + esc(o[1]) + "</option>";
    }).join("");
  }

  /**
   * Monta o formulário dentro de `alvo`.
   * opcoes: { origem: "final" | "modal", plano: "plano2", ciclo: "mensal" | "anual", mostrarPlano: bool }
   */
  function montarFormulario(alvo, opcoes) {
    opcoes = opcoes || {};
    var n = ++contador;
    var id = function (c) { return "f" + n + "-" + c; };
    var chips = PERFIS.map(function (p) {
      return '<label class="chip"><input type="radio" name="perfil" value="' + p[0] + '"><span>' + p[1] + "</span></label>";
    }).join("");

    alvo.innerHTML =
      '<form class="form" novalidate>' +
      '<div class="form__duplo">' +
      '<div class="campo"><label for="' + id("nome") + '">Nome</label>' +
      '<input id="' + id("nome") + '" name="nome" type="text" autocomplete="name" maxlength="120" required aria-describedby="' + id("nome-e") + '">' +
      '<span class="campo__erro" id="' + id("nome-e") + '"></span></div>' +
      '<div class="campo"><label for="' + id("whatsapp") + '">WhatsApp</label>' +
      '<input id="' + id("whatsapp") + '" name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="(11) 91234-5678" maxlength="15" required aria-describedby="' + id("whatsapp-e") + '">' +
      '<span class="campo__erro" id="' + id("whatsapp-e") + '"></span></div>' +
      "</div>" +
      '<div class="campo"><label for="' + id("email") + '">E-mail</label>' +
      '<input id="' + id("email") + '" name="email" type="email" autocomplete="email" maxlength="254" required aria-describedby="' + id("email-e") + '">' +
      '<span class="campo__erro" id="' + id("email-e") + '"></span></div>' +
      '<fieldset class="campo" aria-describedby="' + id("perfil-e") + '"><legend>Você é:</legend><div class="chips">' + chips + "</div>" +
      '<span class="campo__erro" id="' + id("perfil-e") + '"></span></fieldset>' +
      (opcoes.mostrarPlano
        ? '<div class="campo"><label for="' + id("plano") + '">Plano de interesse</label>' +
          '<select id="' + id("plano") + '" name="plano" aria-describedby="' + id("plano-e") + '">' + opcoesPlano(opcoes.plano) + "</select>" +
          '<span class="campo__erro" id="' + id("plano-e") + '"></span></div>'
        : '<input type="hidden" name="plano" value="' + esc(opcoes.plano || "") + '">') +
      '<input type="hidden" name="ciclo" value="' + esc(opcoes.ciclo || "") + '">' +
      '<div class="mel" aria-hidden="true"><label for="' + id("site") + '">Não preencha este campo</label>' +
      '<input id="' + id("site") + '" name="site" type="text" tabindex="-1" autocomplete="off"></div>' +
      '<div class="campo"><label class="aceite"><input type="checkbox" name="aceite" required aria-describedby="' + id("aceite-e") + '">' +
      '<span>Concordo com a <a href="/privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a></span></label>' +
      '<span class="campo__erro" id="' + id("aceite-e") + '"></span></div>' +
      '<div class="form__status" role="alert"></div>' +
      '<button class="btn btn--primario btn--bloco" type="submit">Quero minha vaga</button>' +
      '<p class="form__privado">Seus dados ficam só com a gente. Nada de spam.</p>' +
      "</form>";

    var form = alvo.querySelector("form");
    var whats = form.elements.whatsapp;
    var botao = form.querySelector("button[type=submit]");
    var status = form.querySelector(".form__status");
    var enviando = false;

    whats.addEventListener("input", function () { whats.value = formatarWhats(whats.value); });

    function campoErro(nome, msg) {
      var el = form.querySelector("#" + id(nome + "-e"));
      if (el) el.textContent = msg || "";
      var inp = nome === "perfil" ? null : form.elements[nome];
      if (inp && inp.setAttribute) { if (msg) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid"); }
    }
    ["nome", "whatsapp", "email", "aceite", "plano"].forEach(function (c) {
      var el = form.elements[c];
      if (el && el.addEventListener) el.addEventListener(c === "aceite" || c === "plano" ? "change" : "input", function () { campoErro(c, ""); });
    });
    form.querySelectorAll("input[name=perfil]").forEach(function (r) { r.addEventListener("change", function () { campoErro("perfil", ""); }); });

    function validar(d) {
      var erros = {};
      if (d.nome.length < 2) erros.nome = "Digite seu nome.";
      var dig = d.whatsapp.replace(/\D/g, "");
      if (dig.length < 10 || dig.length > 11) erros.whatsapp = "Digite um WhatsApp com DDD.";
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email)) erros.email = "Digite um e-mail válido.";
      if (!d.perfil) erros.perfil = "Escolha uma opção.";
      if (!d.aceite) erros.aceite = "Aceite a política para continuar.";
      return erros;
    }

    function estadoCarregando(sim) {
      enviando = sim;
      botao.disabled = sim;
      botao.setAttribute("aria-busy", String(sim));
      botao.classList.toggle("carregando", sim);
      botao.textContent = sim ? "Enviando..." : "Quero minha vaga";
    }

    function mostrarSucesso(posicao) {
      var linha = posicao ? "Você está dentro. É o nº " + esc(posicao) + " da fila." : "Você está dentro.";
      alvo.innerHTML =
        '<div class="sucesso" tabindex="-1">' +
        '<div class="sucesso__icone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></div>' +
        "<h3>" + linha + "</h3>" +
        "<p>Quando a sua vaga liberar, você recebe o acesso no WhatsApp e no e-mail.</p>" +
        '<a class="btn btn--primario" href="' + esc(S.instagram) + '" target="_blank" rel="noopener">Seguir ' + esc(S.instagramUser) + "</a>" +
        "</div>";
      var s = alvo.querySelector(".sucesso");
      if (s) s.focus();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (enviando) return;
      status.textContent = "";
      var perfilSel = form.querySelector("input[name=perfil]:checked");
      var d = {
        nome: form.elements.nome.value.trim(),
        whatsapp: whats.value,
        email: form.elements.email.value.trim().toLowerCase(),
        perfil: perfilSel ? perfilSel.value : "",
        plano: (form.elements.plano && form.elements.plano.value) || "",
        ciclo: form.elements.ciclo.value || "",
        aceite: form.elements.aceite.checked,
        site: form.elements.site.value
      };
      ["nome", "whatsapp", "email", "perfil", "aceite"].forEach(function (c) { campoErro(c, ""); });
      var erros = validar(d);
      var chaves = Object.keys(erros);
      if (chaves.length) {
        chaves.forEach(function (c) { campoErro(c, erros[c]); });
        var primeiro = chaves[0] === "perfil" ? form.querySelector("input[name=perfil]") : form.elements[chaves[0]];
        if (primeiro && primeiro.focus) primeiro.focus();
        return;
      }

      // Honeypot: bot preencheu o campo escondido. Finge sucesso e não envia nada.
      if (d.site) { mostrarSucesso(null); return; }

      if (!S.supabaseKey || /COLE_AQUI/.test(S.supabaseKey)) {
        status.textContent = "O formulário ainda não está configurado. Tente de novo mais tarde.";
        if (window.console) console.warn("[Máquina] Preencha supabaseKey em assets/js/config.js");
        return;
      }

      estadoCarregando(true);
      var headers = { "Content-Type": "application/json", apikey: S.supabaseKey };
      // Chave legada (JWT) também vai no Authorization. A publishable key nova vai só no apikey.
      if (/^eyJ/.test(S.supabaseKey)) headers.Authorization = "Bearer " + S.supabaseKey;

      var controle = "AbortController" in window ? new AbortController() : null;
      var limite = setTimeout(function () { if (controle) controle.abort(); }, 15000);

      fetch(S.supabaseUrl.replace(/\/$/, "") + "/rest/v1/rpc/entrar_lista_espera", {
        method: "POST",
        headers: headers,
        signal: controle ? controle.signal : undefined,
        body: JSON.stringify({
          p_nome: d.nome,
          p_email: d.email,
          p_whatsapp: d.whatsapp.replace(/\D/g, ""),
          p_perfil: d.perfil,
          p_plano_interesse: d.plano || null,
          p_ciclo: d.plano ? (d.ciclo || null) : null,
          p_utm_source: UTMS.utm_source || null,
          p_utm_medium: UTMS.utm_medium || null,
          p_utm_campaign: UTMS.utm_campaign || null,
          p_utm_content: UTMS.utm_content || null,
          p_utm_term: UTMS.utm_term || null,
          p_pagina_origem: (location.pathname + "#" + (opcoes.origem || "form")).slice(0, 500)
        })
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, corpo: j }; });
        })
        .then(function (res) {
          clearTimeout(limite);
          if (res.ok && res.corpo && res.corpo.posicao) {
            window.mcTrack("Lead", { content_name: d.plano || "lista_espera" });
            mostrarSucesso(res.corpo.posicao);
            return;
          }
          estadoCarregando(false);
          var msg = (res.corpo && res.corpo.message) || "";
          var mapa = ERROS_SERVIDOR[msg];
          if (mapa) { campoErro(mapa[0], mapa[1]); return; }
          status.textContent = "Não conseguimos salvar seus dados agora. Tente de novo em instantes.";
        })
        .catch(function () {
          clearTimeout(limite);
          estadoCarregando(false);
          status.textContent = "Parece que a conexão caiu. Confira sua internet e tente de novo.";
        });
    });

    return form;
  }
  window.mcMontarFormulario = montarFormulario;

  /* ---------- Inicialização ---------- */
  montarMenu();
  montarRodape();
})();
