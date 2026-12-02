/* ===== CONTATO DE CADA COLABORADORA =====
   Um site só, com um link para cada pessoa:
     .../cursos.html            → WhatsApp da Williane (padrão)
     .../cursos.html?c=mayara   → WhatsApp da Mayara
     .../index.html?c=karen     → WhatsApp da Karen (vale para as duas páginas)
   Todos os botões de WhatsApp do site passam a ir para o contato do link,
   menos os que têm data-contato-fixo (o rodapé, sempre com o contato da Williane).
   O site lembra de quem veio o lead por 30 dias (no navegador dele).
   Para incluir alguém: acrescente uma linha em CONTATOS (código sem acento,
   em minúsculas, e o WhatsApp com 55 + DDD + número, só dígitos). */
(function () {
  var CONTATOS = {
    williane: { nome: 'Williane', whatsapp: '5574999575795' },
    mayara:   { nome: 'Mayara',   whatsapp: '5574981270882' },
    karen:    { nome: 'Karen',    whatsapp: '5577981525817' },
    monaliza: { nome: 'Monaliza', whatsapp: '5577981233560' },
  };
  var PADRAO = 'williane';
  var DIAS = 30;
  var CHAVE = 'contato-site';

  function normalizar(v) {
    return String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  function lerSalvo() {
    try {
      var d = JSON.parse(localStorage.getItem(CHAVE));
      if (d && CONTATOS[d.c] && Date.now() - d.em < DIAS * 86400000) return d.c;
    } catch (e) { /* navegador sem armazenamento: segue com o padrão */ }
    return null;
  }

  var codigo = null;
  try { codigo = normalizar(new URLSearchParams(location.search).get('c')); } catch (e) { /* navegador antigo */ }
  if (codigo && CONTATOS[codigo]) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ c: codigo, em: Date.now() })); } catch (e) { /* ok */ }
  } else {
    codigo = lerSalvo() || PADRAO;
  }

  var contato = CONTATOS[codigo];
  window.CONTATO_SITE = { codigo: codigo, nome: contato.nome, whatsapp: contato.whatsapp };

  function aplicar() {
    // Botões e links de WhatsApp → contato do link (menos os fixos, como o rodapé).
    var links = document.querySelectorAll('a[href*="wa.me/"]:not([data-contato-fixo])');
    for (var i = 0; i < links.length; i++) {
      links[i].href = links[i].getAttribute('href').replace(/wa\.me\/\d+/, 'wa.me/' + contato.whatsapp);
    }
    // Links entre as páginas do site levam o código junto (caso o navegador não guarde nada).
    if (codigo === PADRAO) return;
    var internos = document.querySelectorAll('a[href^="index.html"], a[href^="cursos.html"]');
    for (var j = 0; j < internos.length; j++) {
      var partes = internos[j].getAttribute('href').split('#');
      if (/[?&]c=/.test(partes[0])) continue;
      partes[0] += (partes[0].indexOf('?') >= 0 ? '&' : '?') + 'c=' + encodeURIComponent(codigo);
      internos[j].setAttribute('href', partes.join('#'));
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
  else aplicar();
})();
