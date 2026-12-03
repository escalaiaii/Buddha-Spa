/* =========================================================
   Home: planos, modal, chamada final, CTA flutuante,
   animações de entrada.
   ========================================================= */
(function () {
  "use strict";
  var C = window.CONFIG || { planos: [] };
  var S = window.SITE || {};
  var doc = document;
  var ciclo = "mensal";

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Valor zero ou vazio aparece como placeholder visível
  function preco(v) {
    var n = Number(v);
    if (!n) return "R$ 00";
    return "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  function qtd(v) { var n = Number(v); return n ? n.toLocaleString("pt-BR") : "00"; }
  function plural(n, um, varios) { return Number(n) === 1 ? um : varios; }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  function modoCheckout() { return C.modoCompra === "checkout"; }

  /* ---------- Cartões de plano ---------- */
  var lista = doc.getElementById("cards-planos");
  function renderPlanos() {
    if (!lista) return;
    lista.innerHTML = (C.planos || []).map(function (p) {
      var valor = ciclo === "anual" ? p.precoAnualMes : p.precoMensal;
      var nota = ciclo === "anual" ? "por mês, no plano anual" : "cobrado todo mês";
      return '<article class="plano' + (p.destaque ? " plano--destaque" : "") + '" aria-labelledby="pl-' + esc(p.id) + '">' +
        (p.destaque ? '<span class="plano__selo">Mais escolhido</span>' : "") +
        '<h3 id="pl-' + esc(p.id) + '">' + esc(p.nome) + "</h3>" +
        '<p class="plano__publico">' + esc(p.publico) + "</p>" +
        '<div class="plano__preco"><strong>' + preco(valor) + "</strong><span>/mês</span></div>" +
        '<p class="plano__nota">' + nota + "</p>" +
        '<div class="plano__limites">' +
        "<div><span>" + plural(p.designSystems, "Design system", "Design systems") + "</span><b>" + qtd(p.designSystems) + "</b></div>" +
        "<div><span>Slides por mês</span><b>" + qtd(p.slidesMes) + "</b></div>" +
        "</div>" +
        '<ul class="plano__recursos">' + (p.recursos || []).map(function (r) { return "<li>" + CHECK + "<span>" + esc(r) + "</span></li>"; }).join("") + "</ul>" +
        '<button class="btn ' + (p.destaque ? "btn--primario" : "btn--secundario") + ' btn--bloco" type="button" data-assinar="' + esc(p.id) + '">Assinar</button>' +
        "</article>";
    }).join("");
  }

  /* ---------- Alternador mensal / anual ---------- */
  var selo = doc.getElementById("economize");
  if (selo) {
    var d = Number(C.descontoAnual) || 0;
    selo.textContent = "economize " + d + "%";
    selo.hidden = !d;
  }
  doc.querySelectorAll("[data-ciclo]").forEach(function (b) {
    b.addEventListener("click", function () {
      ciclo = b.getAttribute("data-ciclo");
      doc.querySelectorAll("[data-ciclo]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      renderPlanos();
    });
  });

  /* ---------- Modal da lista de espera ---------- */
  var modal = doc.getElementById("modal-lista");
  var modalTitulo = doc.getElementById("modal-titulo");
  var modalForm = doc.getElementById("modal-form");
  var ultimoFoco = null;

  function abrirModal(planoId, titulo) {
    if (!modal) return;
    ultimoFoco = doc.activeElement;
    modalTitulo.textContent = titulo || "Garanta sua vaga";
    window.mcMontarFormulario(modalForm, { origem: "modal-" + (planoId || "geral"), plano: planoId, ciclo: ciclo, mostrarPlano: true });
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    doc.body.classList.add("modal-aberto");
    var primeiro = modalForm.querySelector("input[name=nome]");
    if (primeiro) primeiro.focus();
  }
  function fecharModal() {
    if (!modal) return;
    if (typeof modal.close === "function" && modal.open) modal.close(); else modal.removeAttribute("open");
  }
  if (modal) {
    modal.addEventListener("close", function () {
      doc.body.classList.remove("modal-aberto");
      if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    });
    modal.addEventListener("click", function (e) { if (e.target === modal) fecharModal(); });
    modal.querySelector("[data-fechar]").addEventListener("click", fecharModal);
  }

  /* ---------- Assinar / créditos ---------- */
  doc.addEventListener("click", function (e) {
    var b = e.target.closest("[data-assinar]");
    if (b) {
      var p = (C.planos || []).filter(function (x) { return x.id === b.getAttribute("data-assinar"); })[0];
      if (!p) return;
      window.mcTrack("InitiateCheckout", { content_name: p.nome, content_ids: [p.id], content_category: ciclo });
      var link = ciclo === "anual" ? p.checkoutAnual : p.checkoutMensal;
      if (modoCheckout() && link) { location.href = link; return; }
      if (modoCheckout() && !link && window.console) console.warn("[Máquina] Sem link de checkout para " + p.id + " (" + ciclo + "). Abrindo a lista de espera.");
      abrirModal(p.id, "Garanta sua vaga no plano " + p.nome);
      return;
    }
    if (e.target.closest("[data-creditos]")) {
      var c = C.creditos && C.creditos.checkout;
      if (modoCheckout() && c) { location.href = c; return; }
      abrirModal("creditos", "Garanta sua vaga e seus créditos");
    }
  });

  /* ---------- WhatsApp do Ilimitado ---------- */
  var zap = doc.getElementById("zap-ilimitado");
  if (zap) {
    var numero = String(C.whatsapp || "").replace(/\D/g, "");
    zap.href = "https://wa.me/" + numero + "?text=" + encodeURIComponent(C.mensagemWhatsapp || "Olá! Quero saber sobre o plano Ilimitado.");
  }

  /* ---------- Chamada final ---------- */
  var finalForm = doc.getElementById("final-form");
  var finalCta = doc.getElementById("final-cta");
  var finalSub = doc.getElementById("final-sub");
  if (modoCheckout()) {
    if (finalForm) finalForm.hidden = true;
    if (finalCta) finalCta.hidden = false;
    if (finalSub) finalSub.textContent = "Escolha o plano que cabe na sua rotina e gere o primeiro carrossel hoje.";
  } else if (finalForm) {
    window.mcMontarFormulario(finalForm, { origem: "final", mostrarPlano: false });
  }

  renderPlanos();

  /* ---------- Planos na tela: ViewContent + CTA flutuante ---------- */
  var secPlanos = doc.getElementById("planos");
  var flutuante = doc.getElementById("cta-flutuante");
  var viu = false;
  if (secPlanos && "IntersectionObserver" in window) {
    new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting && !viu) { viu = true; window.mcTrack("ViewContent", { content_name: "Planos" }); }
      });
    }, { threshold: 0.15 }).observe(secPlanos);
  }
  if (flutuante) {
    // Também some no topo da página, onde o botão do hero já está visível
    var hero = doc.querySelector(".hero");
    if (hero && "IntersectionObserver" in window) {
      var heroVisivel = true, planosVisivel = false, finalVisivel = false;
      var secFinal = doc.getElementById("comecar");
      function aplicar() { flutuante.classList.toggle("oculto", heroVisivel || planosVisivel || finalVisivel); }
      // Faixa central da tela: conta como "na tela" o que ocupa o meio do viewport
      new IntersectionObserver(function (ents) {
        heroVisivel = ents[0].isIntersecting; aplicar();
      }, { rootMargin: "0px 0px -55% 0px" }).observe(hero);
      new IntersectionObserver(function (ents) {
        planosVisivel = ents[0].isIntersecting; aplicar();
      }, { rootMargin: "-35% 0px -35% 0px" }).observe(secPlanos);
      // Some também sobre o formulário final, para não cobrir os campos
      if (secFinal) new IntersectionObserver(function (ents) {
        finalVisivel = ents[0].isIntersecting; aplicar();
      }, { rootMargin: "0px 0px -20% 0px" }).observe(secFinal);
    }
    doc.body.classList.add("tem-cta-flutuante");
  }

  /* ---------- Animação de entrada ---------- */
  var revelar = doc.querySelectorAll(".revela");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visivel"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    revelar.forEach(function (el) { io.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add("visivel"); });
  }
})();
