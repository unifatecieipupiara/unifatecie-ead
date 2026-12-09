/* ===== CONTATO DE CADA COLABORADORA =====
   Um site só, com um link para cada pessoa:
     .../cursos.html            → WhatsApp da Williane (padrão)
     .../cursos.html?c=mayara   → WhatsApp da Mayara
     .../index.html?c=karen     → WhatsApp da Karen (vale para as duas páginas)
   Todos os botões de WhatsApp do site passam a ir para o contato do link,
   menos os que têm data-contato-fixo (o rodapé, sempre com o contato da Williane).
   O site lembra de quem veio o lead por 30 dias (no navegador dele).
   Para incluir alguém: acrescente uma linha em CONTATOS (código sem acento,
   em minúsculas, e o WhatsApp com 55 + DDD + número, só dígitos).
   A mesma lista monta a seção "Nossa equipe" (só no site padrão, sem código):
   "completo" é o nome no card, "cargo" vai embaixo do nome e "foto" é o caminho
   da imagem (ex.: 'equipe/karen.jpg'); sem foto, o card mostra a inicial.
   IMPORTANTE: depois de mudar este arquivo, troque o número em "contato.js?v=..."
   no index.html e no cursos.html, para os navegadores buscarem a versão nova. */
(function () {
  var CONTATOS = {
    williane: { nome: 'Williane', whatsapp: '5574999575795', completo: 'Williane Martins', cargo: 'Coordenação e Atendimento ao Aluno', foto: 'equipe/williane.jpg' },
    mayara:   { nome: 'Mayara',   whatsapp: '5574981270882', completo: 'Mayara Fernandes', cargo: 'Setor de Matrículas', foto: 'equipe/mayara.jpg' },
    karen:    { nome: 'Karen',    whatsapp: '5577981525817', completo: 'Karen Mirielly',   cargo: 'Setor de Matrículas', foto: 'equipe/karen.jpg' },
    monaliza: { nome: 'Monaliza', whatsapp: '5577981233560', completo: 'Monaliza',         cargo: 'Setor de Matrículas', foto: '' },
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
  // Marca o site padrão logo no início (o CSS mostra "Nossa equipe" só nele, sem piscar).
  if (codigo === PADRAO) document.documentElement.setAttribute('data-site-padrao', '');

  function telefone(numero) {
    var d = String(numero).replace(/^55/, '');
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
  }

  // Seção "Nossa equipe": um card por pessoa da lista, com foto (ou iniciais) e WhatsApp.
  function montarEquipe() {
    var lista = document.getElementById('equipeLista');
    if (!lista || codigo !== PADRAO) return;
    lista.innerHTML = '';
    Object.keys(CONTATOS).forEach(function (id) {
      var p = CONTATOS[id];
      var card = document.createElement('article');
      card.className = 'equipe-card';
      var foto;
      if (p.foto) {
        foto = document.createElement('img');
        foto.src = p.foto;
        foto.alt = 'Foto de ' + (p.completo || p.nome);
        foto.loading = 'lazy';
      } else {
        foto = document.createElement('span');
        foto.setAttribute('aria-hidden', 'true');
        foto.textContent = p.nome.charAt(0).toUpperCase();
      }
      foto.className = 'equipe-foto';
      var nome = document.createElement('h3');
      nome.textContent = p.completo || p.nome;
      var cargo = document.createElement('p');
      cargo.className = 'equipe-cargo';
      cargo.textContent = p.cargo || '';
      var tel = document.createElement('p');
      tel.className = 'equipe-tel';
      tel.textContent = telefone(p.whatsapp);
      var botao = document.createElement('a');
      botao.className = 'btn-wpp-card';
      botao.target = '_blank';
      botao.rel = 'noopener';
      botao.setAttribute('data-contato-fixo', ''); // cada card vai para a própria pessoa
      botao.href = 'https://wa.me/' + p.whatsapp + '?text=' +
        encodeURIComponent('Olá, ' + p.nome + '! Vi a lista de cursos no site dos Polos UniFatecie e quero saber mais.');
      botao.textContent = '💬 Chamar no WhatsApp';
      card.append(foto, nome, cargo, tel, botao);
      lista.appendChild(card);
    });
  }

  function aplicar() {
    montarEquipe();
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
