/* =========================================================
   Karine Stringari Advocacia | js/main.js
   Sem build e sem módulos: abre direto do arquivo.
   ========================================================= */

/* ---------- CONFIG: troque aqui ---------- */
var CONFIG = {
  whatsapp: '5511978690720', // DDI + DDD + número, só dígitos
  nome: 'Dra. Karine',
  // 0 = domingo ... 6 = sábado. null = fechado. Cada dia aceita um ou mais intervalos.
  horarios: {
    0: null,
    1: [['09:00', '12:00'], ['13:30', '17:00']],
    2: [['09:00', '12:00'], ['13:30', '17:00']],
    3: [['09:00', '12:00'], ['13:30', '17:00']],
    4: [['09:00', '12:00'], ['13:30', '17:00']],
    5: [['09:00', '12:00'], ['13:30', '17:00']],
    6: null
  },
  // Triagem: situações de cada área (a chave é o value do radio da 1ª pergunta).
  situacoes: {
    familia: ['Divórcio ou separação', 'Guarda e convivência dos filhos', 'Pensão alimentícia', 'Inventário ou partilha de bens', 'União estável', 'Outra situação de família'],
    trabalho: ['Fui demitido(a) e tenho dúvidas sobre as verbas', 'Horas extras ou adicionais não pagos', 'Assédio ou situação constrangedora', 'Acidente ou doença do trabalho', 'Trabalhei sem carteira assinada', 'Outra situação de trabalho'],
    previdencia: ['Quero saber se já posso me aposentar', 'O INSS negou o meu benefício', 'Quero revisar um benefício', 'Pensão por morte', 'Auxílio por doença ou acidente', 'Outra questão com o INSS'],
    imovel: ['Regularizar um imóvel', 'Comprar imóvel em leilão', 'Contrato de compra e venda', 'Imóvel em herança ou usufruto', 'Contrato de aluguel', 'Outra questão de imóvel']
  },
  rotulos: {
    familia: 'Família', trabalho: 'Trabalho', previdencia: 'INSS e aposentadoria', imovel: 'Imóvel',
    sem: 'Ainda não há processo', notificacao: 'Recebi notificação, citação ou carta do INSS', processo: 'Já existe um processo', naosei: 'Não sei dizer',
    prazo: 'Tenho prazo correndo ou audiência marcada', semanas: 'Quero resolver nas próximas semanas', entender: 'Quero entender meus direitos'
  },
  // Observação que aparece na ficha conforme a urgência.
  notas: {
    prazo: 'Com prazo correndo, mande junto uma foto do documento: a data aparece nele. A Dra. Karine confere assim que receber.',
    semanas: 'Na primeira conversa você recebe a lista do que separar e os caminhos possíveis, por escrito.',
    entender: 'Sem pressa. A primeira conversa serve justamente para explicar o que a lei prevê para o seu caso.'
  },
  notaInicial: 'Responda às perguntas ao lado. A ficha vira a mensagem que você manda para a Dra. Karine.'
};

(function () {
  'use strict';

  var doc = document.documentElement;
  var calmo = doc.classList.contains('calmo');
  var temGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var finoPonteiro = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function linkWA(msg) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg); }

  /* ---------- Links de WhatsApp ---------- */
  $$('[data-wa]').forEach(function (a) {
    a.href = linkWA(a.getAttribute('data-msg') || 'Olá, ' + CONFIG.nome + '!');
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- Datas ---------- */
  var hoje = new Date();
  var meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  $$('[data-hoje]').forEach(function (el) { el.textContent = hoje.getDate() + ' ' + meses[hoje.getMonth()] + ' ' + hoje.getFullYear(); });
  $$('[data-ficha-data]').forEach(function (el) { el.textContent = dois(hoje.getDate()) + '/' + dois(hoje.getMonth() + 1) + '/' + hoje.getFullYear(); });
  $$('[data-ano]').forEach(function (el) { el.textContent = hoje.getFullYear(); });
  window.QR_data = { dia: hoje.getDate(), mes: meses[hoje.getMonth()], ano: hoje.getFullYear() };

  /* ---------- Horários: hoje e aberto agora ---------- */
  (function () {
    var dia = hoje.getDay();
    $$('[data-horas] li').forEach(function (li) {
      if (li.getAttribute('data-dias').split(',').indexOf(String(dia)) > -1) li.classList.add('hoje');
    });
    var selo = $('[data-aberto]');
    if (!selo) return;
    var min = hoje.getHours() * 60 + hoje.getMinutes();
    function m(h) { var p = h.split(':'); return +p[0] * 60 + +p[1]; }
    function fmt(h) { var p = h.split(':'); return +p[0] + 'h' + (p[1] !== '00' ? p[1] : ''); }
    var h0 = CONFIG.horarios[dia] || [], txt;
    for (var k = 0; k < h0.length; k++) {
      if (min >= m(h0[k][0]) && min < m(h0[k][1])) { txt = 'Aberto agora, até ' + fmt(h0[k][1]) + '.'; break; }
    }
    if (!txt) {
      var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
      busca: for (var i = 0; i < 8; i++) {
        var d = (dia + i) % 7, hs = CONFIG.horarios[d];
        if (!hs) continue;
        for (var j = 0; j < hs.length; j++) {
          if (i === 0 && min >= m(hs[j][0])) continue;
          txt = 'Fechado agora. Abre ' + (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : nomes[d]) + ' às ' + fmt(hs[j][0]) + '.';
          break busca;
        }
      }
    }
    if (txt) { selo.textContent = txt; selo.hidden = false; }
  })();

  /* ---------- Menu do celular ---------- */
  (function () {
    var botao = $('[data-menu-abrir]'), menu = $('[data-menu]'), main = $('main');
    if (!botao || !menu) return;
    function fechar(foco) {
      menu.hidden = true; doc.classList.remove('menu-aberto');
      botao.setAttribute('aria-expanded', 'false'); $('.sr', botao).textContent = 'Abrir menu';
      if (main) main.inert = false;
      if (window.lenis) window.lenis.start();
      if (foco) botao.focus();
    }
    function abrir() {
      menu.hidden = false; doc.classList.add('menu-aberto');
      botao.setAttribute('aria-expanded', 'true'); $('.sr', botao).textContent = 'Fechar menu';
      if (main) main.inert = true;
      if (window.lenis) window.lenis.stop();
      var a = $('a', menu); if (a) a.focus();
    }
    botao.addEventListener('click', function () { menu.hidden ? abrir() : fechar(true); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { fechar(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) fechar(true); });
  })();

  /* ---------- Áreas: pastas com orelha (abas) ---------- */
  (function () {
    var abas = $$('.orelha');
    if (!abas.length) return;
    function selecionar(aba, foco) {
      abas.forEach(function (a) {
        var sel = a === aba;
        a.setAttribute('aria-selected', sel ? 'true' : 'false');
        a.tabIndex = sel ? 0 : -1;
        var painel = document.getElementById(a.getAttribute('aria-controls'));
        painel.hidden = !sel;
        if (sel && temGSAP && !calmo) {
          gsap.fromTo(painel, { y: 26, opacity: .2 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', clearProps: 'transform,opacity' });
          gsap.fromTo($('.pasta__foto > img:first-child', painel), { rotate: -4, scale: .94 }, { rotate: 1.4, scale: 1, duration: .9, ease: 'elastic.out(1, .6)' });
          gsap.fromTo($('.pasta__icone', painel), { y: 30, rotate: 14, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: .8, delay: .1, ease: 'back.out(1.8)' });
        }
      });
      if (foco) aba.focus();
    }
    abas.forEach(function (a, i) {
      a.addEventListener('click', function () { selecionar(a); });
      a.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = abas[(i + 1) % abas.length];
        if (e.key === 'ArrowLeft') n = abas[(i - 1 + abas.length) % abas.length];
        if (e.key === 'Home') n = abas[0];
        if (e.key === 'End') n = abas[abas.length - 1];
        if (n) { e.preventDefault(); selecionar(n, true); }
      });
    });
  })();

  /* ---------- Triagem do caso ---------- */
  (function () {
    var quiz = $('[data-quiz]');
    if (!quiz) return;
    var etapas = $$('[data-etapa]', quiz);
    var bVoltar = $('[data-quiz-voltar]', quiz), bSeguir = $('[data-quiz-seguir]', quiz);
    var conta = $('[data-quiz-conta]', quiz), barra = $('[data-quiz-barra]', quiz), nos = $$('.quiz__fio i', quiz);
    var lista = $('[data-situacoes]', quiz);
    var ficha = $('.ficha'), enviar = $('[data-ficha-enviar]'), nota = $('[data-ficha-nota]');
    var nomeInput = $('#q-nome');
    var atual = 0;
    var r = { area: '', situacao: '', fase: '', urgencia: '' };
    var chaves = ['area', 'situacao', 'fase', 'urgencia'];

    function montarSituacoes(area) {
      lista.innerHTML = '';
      (CONFIG.situacoes[area] || []).forEach(function (txt, i) {
        var l = document.createElement('label'); l.className = 'opcao';
        var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'situacao'; inp.value = txt;
        if (i === 0) inp.setAttribute('aria-describedby', 'triagem-titulo');
        var s = document.createElement('span'); s.textContent = txt;
        l.appendChild(inp); l.appendChild(s); lista.appendChild(l);
      });
    }

    // Máquina de escrever: preenche o campo da ficha letra por letra
    var timers = {};
    function escrever(campo, texto) {
      var dd = $('[data-f="' + campo + '"]', ficha);
      clearInterval(timers[campo]);
      if (!texto) { dd.innerHTML = '<span class="vazio">a preencher</span>'; return; }
      if (calmo) { dd.textContent = texto; return; }
      var i = 0; dd.textContent = '';
      var cur = document.createElement('span'); cur.className = 'cursor-maquina';
      var txt = document.createTextNode('');
      dd.appendChild(txt); dd.appendChild(cur);
      timers[campo] = setInterval(function () {
        i += 2; txt.nodeValue = texto.slice(0, i);
        if (i >= texto.length) { clearInterval(timers[campo]); setTimeout(function () { if (cur.parentNode) cur.parentNode.removeChild(cur); }, 500); }
      }, 22);
    }

    function rotulo(v) { return CONFIG.rotulos[v] || v; }
    function completo() { return chaves.every(function (k) { return !!r[k]; }); }

    function mensagem() {
      var nome = (nomeInput.value || '').trim();
      var m = 'Olá, ' + CONFIG.nome + '! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Fiz a triagem no site:\n' +
        '- Área: ' + rotulo(r.area) + '\n' +
        '- Situação: ' + r.situacao + '\n' +
        '- Em que pé está: ' + rotulo(r.fase) + '\n' +
        '- Urgência: ' + rotulo(r.urgencia) + '\n';
      if (r.urgencia === 'prazo') m += 'Tenho um documento com prazo e posso enviar a foto.\n';
      return m + 'Gostaria de agendar uma primeira conversa.';
    }

    function atualizar() {
      etapas.forEach(function (e, i) { e.hidden = i !== atual; });
      conta.textContent = 'Pergunta ' + (atual + 1) + ' de ' + etapas.length;
      bVoltar.disabled = atual === 0;
      var respondida = !!r[chaves[atual]];
      bSeguir.disabled = !respondida;
      $('span', bSeguir).textContent = atual === etapas.length - 1 ? 'Ver a ficha' : 'Continuar';
      var feitas = chaves.filter(function (k) { return !!r[k]; }).length;
      barra.style.transform = 'scaleX(' + (feitas / 4) + ')';
      nos.forEach(function (n, i) { n.classList.toggle('feito', !!r[chaves[i]]); });
      var ok = completo();
      ficha.classList.toggle('completa', ok);
      enviar.setAttribute('aria-disabled', ok ? 'false' : 'true');
      enviar.href = ok ? linkWA(mensagem()) : '#triagem';
      nota.textContent = r.urgencia ? CONFIG.notas[r.urgencia] : CONFIG.notaInicial;
    }

    quiz.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type !== 'radio') return;
      if (t.name === 'area' && r.area !== t.value) {
        r.situacao = ''; escrever('situacao', '');
        montarSituacoes(t.value);
      }
      r[t.name] = t.value;
      escrever(t.name, t.name === 'situacao' ? t.value : rotulo(t.value));
      atualizar();
    });
    nomeInput.addEventListener('input', function () { if (completo()) enviar.href = linkWA(mensagem()); });

    function irPara(i) {
      atual = Math.max(0, Math.min(etapas.length - 1, i));
      atualizar();
      var e = etapas[atual];
      if (temGSAP && !calmo) gsap.fromTo(e.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: 'power3.out', clearProps: 'all' });
      var leg = $('legend', e); if (leg) { leg.tabIndex = -1; leg.focus({ preventScroll: true }); }
    }
    bSeguir.addEventListener('click', function () {
      if (atual < etapas.length - 1) irPara(atual + 1);
      else if (completo()) {
        enviar.focus({ preventScroll: true });
        if (window.innerWidth < 1024) { if (window.lenis) window.lenis.scrollTo(ficha, { offset: -90 }); else ficha.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); }
      }
    });
    bVoltar.addEventListener('click', function () { irPara(atual - 1); });
    enviar.addEventListener('click', function (e) { if (!completo()) { e.preventDefault(); bSeguir.focus(); } });
    atualizar();
  })();

  /* ---------- Cursor discreto ---------- */
  if (finoPonteiro && !calmo && temGSAP) (function () {
    var c = document.createElement('div'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var xTo = gsap.quickTo(c, 'x', { duration: .25, ease: 'power3' }), yTo = gsap.quickTo(c, 'y', { duration: .25, ease: 'power3' });
    window.addEventListener('pointermove', function (e) { c.classList.add('ativo'); xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', function (e) { c.classList.toggle('sobre', !!e.target.closest('a, button, label, summary')); });
    document.addEventListener('pointerleave', function () { c.classList.remove('ativo'); });
  })();

  /* ---------- Topo que some ao descer (sem GSAP) ---------- */
  var topo = $('[data-topo]');
  var flutua = $('.wa-flutua');
  function estadoTopo(y, desce) {
    topo.classList.toggle('rolou', y > 30);
    if (flutua) flutua.classList.toggle('visivel', y > window.innerHeight * 1.1);
    topo.classList.toggle('oculto', desce && y > 420 && !doc.classList.contains('menu-aberto'));
  }

  if (!temGSAP || calmo) {
    var ultimoY = 0, pedido = false;
    window.addEventListener('scroll', function () {
      if (pedido) return; pedido = true;
      requestAnimationFrame(function () { var y = window.scrollY; estadoTopo(y, y > ultimoY); ultimoY = y; pedido = false; });
    }, { passive: true });
    doc.classList.add('pronto');
    window.QR_hero = true;
    return;
  }

  /* =========================================================
     Movimento (GSAP + ScrollTrigger + SplitText + Lenis)
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  doc.classList.add('anim');

  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2 || a.hasAttribute('data-ficha-enviar')) return;
      var alvo = $(id);
      if (!alvo) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(alvo, { offset: id === '#inicio' ? 0 : -70, duration: 1.4, onComplete: function () { if (window.QR_garantir) window.QR_garantir(); } });
      else alvo.scrollIntoView({ behavior: 'smooth' });
      if (alvo.tabIndex < 0) alvo.setAttribute('tabindex', '-1');
      setTimeout(function () { alvo.focus({ preventScroll: true }); }, 1000);
    });
  });

  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { estadoTopo(s.scroll(), s.direction === 1); } });

  /* ---------- Revelações com estado final garantido ----------
     Cada animação de entrada toca uma vez ao chegar na seção. Se a pessoa pular
     (âncora do menu, scrollTo, rolagem rápida), ela completa na hora: nada fica escondido. */
  var revelacoes = [];
  function revelar(tw, gatilho, inicio) {
    tw.pause(0);
    var el = typeof gatilho === 'string' ? $(gatilho) : gatilho;
    var r = { tw: tw, el: el };
    revelacoes.push(r);
    ScrollTrigger.create({
      trigger: el, start: inicio || 'top 88%', once: true,
      onEnter: function (self) { if (Math.abs(self.getVelocity()) > 2500) tw.progress(1); else tw.play(); }
    });
    return tw;
  }
  function garantir() {
    var h = window.innerHeight;
    revelacoes.forEach(function (r) {
      if (!r.el || r.tw.progress() === 1) return;
      var b = r.el.getBoundingClientRect();
      if (b.top < h && !r.tw.isActive()) r.tw.progress(1);
    });
  }
  ScrollTrigger.addEventListener('scrollEnd', garantir);
  window.addEventListener('load', function () { setTimeout(garantir, 300); });
  window.QR_garantir = garantir;

  /* ---------- Topo: entrada ---------- */
  var tl = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: function () { doc.classList.add('pronto'); } });
  tl.fromTo('.hero__margem', { scaleY: 0 }, { scaleY: 1, duration: 1.4, ease: 'power2.inOut' }, 0)
    .fromTo('.hero__n', { opacity: 0 }, { opacity: 1, duration: .6, stagger: .08 }, .4);
  tl.call(function () { window.QR_hero = true; window.dispatchEvent(new Event('qr:hero')); }, null, .25);

  /* ---------- Topo: rolagem. O carimbo desce, marca a folha e a câmera mergulha nela ---------- */
  var mm = gsap.matchMedia();
  (function () {
    var palco = $('.hero__palco');
    var saida = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: palco, start: 'top top', end: '+=105%', pin: true, scrub: true, anticipatePin: 1,
        onUpdate: function (s) { window.QR_rolagem = s.progress; }
      }
    });
    // fromTo com início explícito: a entrada em CSS ainda pode estar rodando quando isto é criado
    saida.fromTo('.hero__titulo .hero__linha:nth-child(1) .r', { y: 0, yPercent: 0 }, { yPercent: -110, duration: .2 }, .02)
      .fromTo('.hero__titulo .hero__linha:nth-child(2) .r', { y: 0, yPercent: 0 }, { yPercent: -110, duration: .2 }, .06)
      .to('.hero__n, .hero__regua', { opacity: 0, duration: .12 }, .04)
      .to('.hero__texto', { opacity: 0, duration: .14 }, .2)
      .to('.hero__rodape', { y: 40, opacity: 0, duration: .16 }, 0)
      .to('.hero__margem', { opacity: 0, duration: .2 }, .55)
      .to({}, { duration: .0001 }, 1);
  })();

  /* ---------- Manifesto: o carimbo aparece e as palavras ganham tinta ---------- */
  (function () {
    var p = $('[data-manifesto]');
    if (!p || !window.SplitText) return;
    var sp = SplitText.create(p, { type: 'words', wordsClass: 'palavra', aria: 'none' });
    gsap.to(sp.words, {
      color: '#141C33', stagger: .08, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 45%', scrub: true }
    });
    revelar(gsap.fromTo('[data-selo-dom] .selo', { scale: 1.7, opacity: 0, rotate: -18 }, {
      scale: 1, opacity: 1, rotate: -7, duration: .5, ease: 'back.out(2.2)'
    }), '.manifesto', 'top 85%');
    revelar(gsap.from('.manifesto__assina', { y: 30, opacity: 0, duration: .9, ease: 'power3.out' }), '.manifesto__assina', 'top 92%');
  })();

  /* ---------- Títulos de seção sobem de dentro de uma máscara ---------- */
  $$('.titulo-secao').forEach(function (h) {
    if (!window.SplitText) return;
    SplitText.create(h, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: function (self) {
        return revelar(gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: .1, ease: 'power4.out' }), h, 'top 86%');
      }
    });
  });

  /* ---------- Pastas: entram como se saíssem do arquivo ---------- */
  revelar(gsap.from('.pastas__orelhas .orelha', { opacity: 0, x: -20, stagger: .07, duration: .7, ease: 'power3.out' }), '.pastas', 'top 85%');
  revelar(gsap.from('.pastas .pasta:not([hidden])', { y: 80, rotate: 1.5, transformOrigin: '0 0', duration: 1.1, ease: 'power3.out', clearProps: 'transform' }), '.pastas', 'top 85%');

  /* ---------- Faixa: acelera com a rolagem ---------- */
  (function () {
    var f = $('[data-faixa]');
    if (!f) return;
    var loop = gsap.to(f, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      trigger: '.faixa', start: 'top bottom', end: 'bottom top',
      onUpdate: function (s) {
        var v = s.getVelocity() / 400;
        gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(v), 5), duration: .2, overwrite: true });
        gsap.to(loop, { timeScale: 1, duration: 1.2, delay: .2 });
      }
    });
  })();

  /* ---------- Como funciona: folhas no varal ---------- */
  (function () {
    var trilho = $('[data-varal]'), path = $('[data-fio-varal]');
    if (!trilho) return;
    var folhas = $$('[data-folha]', trilho);

    function desenharFio() {
      var w = trilho.scrollWidth;
      var svg = path.ownerSVGElement;
      svg.style.width = w + 'px';
      // posições de layout (offset), que não mudam com as animações de transform
      var pts = folhas.map(function (f) { return { x: f.offsetLeft + f.offsetWidth / 2, y: f.offsetTop - 26 }; });
      if (!pts.length) return;
      var y0 = pts[0].y - (window.innerWidth < 1024 ? 18 : 70), d = 'M0 ' + y0;
      var prev = { x: 0, y: y0 };
      pts.concat([{ x: w, y: y0 - 30 }]).forEach(function (p) {
        var mx = (prev.x + p.x) / 2, sag = Math.min(90, (p.x - prev.x) * .14);
        d += ' Q' + mx + ' ' + (Math.max(prev.y, p.y) + sag) + ' ' + p.x + ' ' + p.y;
        prev = p;
      });
      path.setAttribute('d', d);
    }

    // balanço: cada folha é um pêndulo com mola
    var ang = folhas.map(function () { return 0; }), vel = folhas.map(function () { return 0; });
    var empurrao = 0;
    gsap.ticker.add(function () {
      for (var i = 0; i < folhas.length; i++) {
        var forca = -ang[i] * .06 - vel[i] * .12 + empurrao * (1 + i * .15) * .02;
        vel[i] += forca; ang[i] += vel[i];
        if (Math.abs(ang[i]) < .001 && Math.abs(vel[i]) < .001) continue;
        folhas[i].style.rotate = ang[i].toFixed(3) + 'deg';
      }
      empurrao *= .8;
    });

    mm.add('(min-width: 1024px)', function () {
      var dist = function () { return trilho.scrollWidth - window.innerWidth; };
      gsap.to(trilho, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: '.como__fixo', start: 'top top', end: function () { return '+=' + dist(); },
          pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { empurrao = Math.max(-40, Math.min(40, s.getVelocity() / 60)); },
          onRefresh: desenharFio
        }
      });
      revelar(gsap.from(folhas, { yPercent: -30, opacity: 0, stagger: .12, duration: 1, ease: 'back.out(1.4)' }), '.como', 'top 60%');
    });
    mm.add('(max-width: 1023px)', function () {
      var ultimo = 0;
      trilho.addEventListener('scroll', function () { var s = trilho.scrollLeft; empurrao = Math.max(-30, Math.min(30, (s - ultimo) * .8)); ultimo = s; }, { passive: true });
    });
    desenharFio();
    window.addEventListener('resize', function () { setTimeout(desenharFio, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenharFio);
    revelar(gsap.fromTo(path, { strokeDasharray: 4000, strokeDashoffset: 4000 }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' }), '.como', 'top 70%');
  })();

  /* ---------- Triagem: a página escurece como papel-carbono que cobre a folha ---------- */
  gsap.fromTo('.triagem', { '--corte': '7%' }, { '--corte': '0%', ease: 'none', scrollTrigger: { trigger: '.triagem', start: 'top bottom', end: 'top 25%', scrub: true } });
  revelar(gsap.from('.ficha__papel', { y: 90, opacity: 0, duration: 1.2, ease: 'power3.out' }), '.triagem__grade', 'top 80%');

  /* ---------- Escritório: grade com inclinação 3D e contador ---------- */
  revelar(gsap.from('.bento__c', { y: 60, opacity: 0, rotateX: -12, transformOrigin: '50% 0', stagger: .07, duration: 1, ease: 'power3.out' }), '.bento', 'top 88%');
  $$('[data-conta]').forEach(function (el) {
    var fim = +el.getAttribute('data-conta'), o = { v: 0 };
    revelar(gsap.to(o, { v: fim, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } }), el, 'top 90%');
  });
  if (finoPonteiro) $$('.bento__c').forEach(function (c) {
    var rx = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' });
    c.addEventListener('pointermove', function (e) {
      var b = c.getBoundingClientRect();
      ry(((e.clientX - b.left) / b.width - .5) * 7); rx(-((e.clientY - b.top) / b.height - .5) * 7);
    });
    c.addEventListener('pointerleave', function () { rx(0); ry(0); });
  });
  if (finoPonteiro) $$('.botao--tinta, .botao--fio').forEach(function (b) {
    var x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .18); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', function () { x(0); y(0); });
  });

  /* ---------- Dúvidas: as notas sobem em sequência ---------- */
  revelar(gsap.from('.nota', { y: 30, opacity: 0, stagger: .06, duration: .8, ease: 'power3.out' }), '.notas', 'top 88%');

  /* ---------- Contato: a linha de assinatura se estende ---------- */
  revelar(gsap.from('.assinatura__linha', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'power3.inOut' }), '.assinatura', 'top 90%');
  revelar(gsap.from('.dado', { y: 30, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out' }), '.contato__dados', 'top 88%');

  /* ---------- O fio da página: costura a margem do manifesto ao rodapé ---------- */
  (function () {
    var fio = $('[data-fio-pagina]'), ini = $('.manifesto'), fim = $('.rodape');
    if (!fio || !ini || !fim) return;
    var linha = $('.fio-pagina__linha', fio), pontos = [];
    var secoes = $$('.areas, .faixa, .triagem, .escritorio, .duvidas, .contato');
    function medir() {
      var top = ini.getBoundingClientRect().top + window.scrollY;
      var alt = fim.getBoundingClientRect().top + window.scrollY - top;
      fio.style.top = top + 'px'; fio.style.height = alt + 'px';
      pontos.forEach(function (p) { p.el.remove(); }); pontos = [];
      secoes.forEach(function (s) {
        var y = s.getBoundingClientRect().top + window.scrollY - top + 40;
        var el = document.createElement('i'); el.className = 'ponto'; el.style.top = y + 'px';
        fio.appendChild(el); pontos.push({ el: el, f: y / alt });
      });
    }
    fio.classList.add('vivo');
    medir();
    ScrollTrigger.addEventListener('refresh', medir);
    gsap.fromTo(linha, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: {
        trigger: ini, start: 'top 55%', endTrigger: fim, end: 'top bottom', scrub: true,
        onUpdate: function (s) { pontos.forEach(function (p) { p.el.style.opacity = s.progress >= p.f ? 1 : 0; }); }
      }
    });
  })();

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
