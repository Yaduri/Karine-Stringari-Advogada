/* =========================================================
   Karine Stringari Advocacia | js/autos3d.js
   Os "autos": um maço de folhas sobre a capa, costurado com o fio
   vermelho em dois furos e amarrado com laço. Tudo feito por código
   (geometria, texturas em canvas, nenhum modelo baixado).
   Ao rolar, um carimbo desce, marca a folha de cima ("Recebido")
   e a câmera mergulha nela até a folha virar a próxima seção.
   Carrega o three.js só depois da página pronta e pausa fora da tela.
   ========================================================= */
(function () {
  'use strict';
  var alvo = document.querySelector('[data-autos3d]');
  if (!alvo) return;
  var doc = document.documentElement;
  var calmo = doc.classList.contains('calmo');

  function temWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  // sem WebGL: mostra a imagem reserva (só carrega nesse caso)
  function semTres() {
    alvo.classList.add('sem3d');
    var img = alvo.querySelector('img[data-src]');
    if (img) img.src = img.getAttribute('data-src');
  }
  if (!temWebGL()) { semTres(); return; }

  function carregar() {
    if (window.THREE) return preparar();
    var s = document.createElement('script');
    s.src = 'vendor/three.min.js';
    s.onload = preparar;
    s.onerror = semTres;
    document.head.appendChild(s);
  }
  function agendar() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(carregar, { timeout: 1500 }); }
  if (document.readyState === 'complete') agendar(); else window.addEventListener('load', agendar);

  // a fonte da máquina de escrever precisa estar carregada antes de desenhar nas texturas
  // o trabalho é dividido em tarefas curtas para não travar a página
  function pausa() { return new Promise(function (ok) { setTimeout(ok, 30); }); }
  var CV = {};
  function preparar() {
    var p = document.fonts && document.fonts.load ? Promise.all([
      document.fonts.load('700 40px "Courier Prime"'), document.fonts.load('400 20px "Courier Prime"')
    ]).catch(function () {}) : Promise.resolve();
    p.then(pausa)
      .then(function () { CV.topo = folhaCanvas('topo', 7); }).then(pausa)
      .then(function () { CV.baixo = folhaCanvas('baixo', 3); }).then(pausa)
      .then(function () { CV.carimbo = carimboCanvas(); CV.borda = bordaCanvas(); CV.sombra = sombraCanvas(); }).then(pausa)
      .then(iniciar);
  }

  /* ---------- utilidades ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function faixa(v, a, b) { return clamp((v - a) / (b - a), 0, 1); }
  function suave(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function aleat(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  var TINTA = '#141C33', FIO = '#B8862B', CARIMBO = '#24408F';

  /* ---------- Texturas desenhadas em canvas ---------- */
  function folhaCanvas(tipo, seed) {
    var W = 1024, H = 1448, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d'), rnd = aleat(seed);
    var grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#FAFAF6'); grad.addColorStop(1, '#F1F2EC');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    // fibras do papel
    for (var i = 0; i < 700; i++) {
      g.fillStyle = 'rgba(20,28,51,' + (rnd() * .035) + ')';
      g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1);
    }
    // margem dupla vermelha
    g.fillStyle = 'rgba(184,134,43,.7)'; g.fillRect(150, 0, 2, H); g.fillRect(158, 0, 2, H);
    // furos do grampo (a costura passa aqui)
    g.fillStyle = TINTA;
    g.font = '400 24px "Courier Prime", monospace';
    g.fillText('fls. ' + (tipo === 'topo' ? '07' : '0' + (2 + Math.floor(rnd() * 4))), W - 170, 96);
    g.font = '700 40px "Courier Prime", monospace';
    g.fillText(tipo === 'topo' ? 'TERMO DE ATENDIMENTO' : 'PROCURAÇÃO', 200, 190);
    g.fillRect(200, 214, 640, 3);
    // linhas de texto (barras) com numeração na margem
    var y = 290, n = 1;
    g.font = '400 20px "Courier Prime", monospace';
    while (y < H - 230) {
      var par = 3 + Math.floor(rnd() * 4);
      for (var l = 0; l < par && y < H - 230; l++) {
        g.fillStyle = 'rgba(184,134,43,.8)'; g.fillText(String(n++), 108 - (n > 10 ? 10 : 0), y + 9);
        var larg = l === par - 1 ? 260 + rnd() * 360 : 700 + rnd() * 70;
        var x = 200;
        while (x < 200 + larg) {
          var w = 30 + rnd() * 110;
          if (x + w > 200 + larg) w = 200 + larg - x;
          g.fillStyle = 'rgba(20,28,51,' + (.36 + rnd() * .16) + ')';
          g.fillRect(x, y, w, 11);
          x += w + 12;
        }
        y += 40;
      }
      y += 34;
    }
    // assinatura e linha
    g.strokeStyle = TINTA; g.lineWidth = 2.2; g.beginPath();
    g.moveTo(560, H - 130); g.lineTo(900, H - 130); g.stroke();
    g.strokeStyle = 'rgba(20,40,110,.85)'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath();
    var sx = 590, sy = H - 150;
    g.moveTo(sx, sy);
    for (var k = 0; k < 9; k++) g.bezierCurveTo(sx + k * 30 + 8, sy - 40 - rnd() * 30, sx + k * 30 + 18, sy + 20, sx + (k + 1) * 30, sy - 6);
    g.stroke();
    return cv;
  }

  function bordaCanvas() {
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 256;
    var g = cv.getContext('2d');
    for (var y = 0; y < 256; y += 4) {
      g.fillStyle = y % 8 ? '#E4E5DE' : '#F4F4EF';
      g.fillRect(0, y, 64, 4);
      g.fillStyle = 'rgba(20,28,51,.08)'; g.fillRect(0, y + 3, 64, 1);
    }
    return cv;
  }

  function carimboCanvas() {
    var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    var g = cv.getContext('2d');
    var d = window.QR_data || { dia: 29, mes: 'nov', ano: 2026 };
    g.strokeStyle = CARIMBO; g.fillStyle = CARIMBO;
    g.lineWidth = 16; g.strokeRect(40, 60, 944, 392);
    g.lineWidth = 5; g.strokeRect(74, 94, 876, 324);
    g.textAlign = 'center';
    g.font = '700 150px "Courier Prime", monospace'; g.fillText('RECEBIDO', 512, 272);
    g.font = '700 58px "Courier Prime", monospace'; g.fillText((d.dia + ' ' + d.mes + ' ' + d.ano).toUpperCase(), 512, 372);
    // tinta irregular: apaga pontos aleatórios
    g.globalCompositeOperation = 'destination-out';
    var r = aleat(11);
    for (var i = 0; i < 2600; i++) { g.globalAlpha = r() * .6; g.fillRect(r() * 1024, r() * 512, 1 + r() * 4, 1 + r() * 3); }
    for (var j = 0; j < 14; j++) { g.globalAlpha = .25 + r() * .3; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 30 + r() * 90, 8 + r() * 30, r() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    return cv;
  }

  function sombraCanvas() {
    var cv = document.createElement('canvas'); cv.width = cv.height = 256;
    var g = cv.getContext('2d');
    var rg = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    rg.addColorStop(0, 'rgba(2,5,13,.7)'); rg.addColorStop(.55, 'rgba(2,5,13,.3)'); rg.addColorStop(1, 'rgba(2,5,13,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    return cv;
  }

  function iniciar() {
    var T = window.THREE;
    if (!T) return;
    var celular = window.matchMedia('(max-width: 760px)').matches || window.matchMedia('(pointer: coarse)').matches;
    var renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { semTres(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, celular ? 1.6 : 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    var tela = renderer.domElement;
    tela.style.opacity = '0';
    tela.style.transition = 'opacity .9s ease';
    alvo.appendChild(tela);
    var aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);

    var cena = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, .05, 80);

    var pm = new T.PMREMGenerator(renderer);
    cena.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture;
    cena.environmentIntensity = .5;
    pm.dispose();
    var sol = new T.DirectionalLight(0xfffaf2, 2.1);
    sol.position.set(-3.2, 9, 2.6);
    sol.castShadow = true;
    sol.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048);
    var sc = sol.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 20;
    sol.shadow.radius = 5; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02;
    cena.add(sol); cena.add(sol.target);
    var contra = new T.DirectionalLight(0xc9d4ff, .6); contra.position.set(4, 3, -4); cena.add(contra);

    /* ----- Materiais ----- */
    function tex(cv, rep) {
      var t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso;
      if (rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(rep[0], rep[1]); }
      return t;
    }
    var texTopo = tex(CV.topo), texBaixo = tex(CV.baixo);
    var papelTopo = new T.MeshPhysicalMaterial({ map: texTopo, roughness: .86, sheen: .5, sheenRoughness: .8, sheenColor: new T.Color(0xffffff), side: T.DoubleSide });
    var papelBaixo = new T.MeshPhysicalMaterial({ map: texBaixo, roughness: .88, sheen: .5, sheenRoughness: .8, sheenColor: new T.Color(0xffffff), side: T.DoubleSide });
    var borda = new T.MeshStandardMaterial({ map: tex(CV.borda, [1, 1]), roughness: .95 });
    var capa = new T.MeshPhysicalMaterial({ color: 0xc3cbd7, roughness: .7, sheen: .3, sheenColor: new T.Color(0xffffff) });
    var fio = new T.MeshPhysicalMaterial({ color: 0xc4922f, roughness: .5, sheen: 1, sheenRoughness: .4, sheenColor: new T.Color(0xffe2a3) });
    var metal = new T.MeshPhysicalMaterial({ color: 0xcfd3da, metalness: 1, roughness: .28 });
    var furo = new T.MeshBasicMaterial({ color: 0x141c33 });
    var laca = new T.MeshPhysicalMaterial({ color: 0x2b3f70, roughness: .32, clearcoat: 1, clearcoatRoughness: .12 });
    var madeira = new T.MeshPhysicalMaterial({ color: 0x5a3a26, roughness: .45, clearcoat: .7, clearcoatRoughness: .25 });
    var borracha = new T.MeshStandardMaterial({ color: 0x1d2f66, roughness: .8 });

    /* ----- Os autos ----- */
    var W = 2.1, L = 2.97, ALT = .22;          // folha A4 em escala e altura do maço
    var mundo = new T.Group(); cena.add(mundo);
    var autos = new T.Group(); mundo.add(autos);

    var chao = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: 0x02050d, opacity: .42 }));
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; mundo.add(chao);
    var contato = new T.Mesh(new T.PlaneGeometry(W * 1.55, L * 1.4), new T.MeshBasicMaterial({ map: tex(CV.sombra), transparent: true, depthWrite: false, opacity: .55 }));
    contato.rotation.x = -Math.PI / 2; contato.position.y = .002; autos.add(contato);

    var capaM = new T.Mesh(new T.BoxGeometry(W + .14, .03, L + .1), capa);
    capaM.position.set(.03, .015, 0); capaM.castShadow = capaM.receiveShadow = true; autos.add(capaM);

    var maco = new T.Mesh(new T.BoxGeometry(W, ALT, L), [borda, borda, papelBaixo, borda, borda, borda]);
    maco.position.y = .03 + ALT / 2; maco.castShadow = maco.receiveShadow = true; autos.add(maco);
    var TOPO = .03 + ALT;

    // folhas soltas por cima: plano com curvatura no canto (papel nunca é perfeitamente plano)
    var folhas = [];
    function novaFolha(mat, i) {
      var geo = new T.PlaneGeometry(W, L, 22, 30);
      geo.rotateX(-Math.PI / 2);
      var base = geo.attributes.position.array.slice();
      var m = new T.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      var f = { m: m, base: base, i: i, y: TOPO + .004 + i * .005, rz: 0, ox: 0, oz: 0 };
      folhas.push(f); autos.add(m);
      return f;
    }
    var rnd = aleat(5);
    for (var i = 0; i < 3; i++) {
      var f = novaFolha(i === 2 ? papelTopo : papelBaixo, i);
      f.rz = (rnd() - .5) * .05; f.ox = (rnd() - .5) * .06; f.oz = (rnd() - .5) * .05;
    }
    var topo = folhas[2];
    function curvar(f, t) {
      var p = f.m.geometry.attributes.position, a = p.array, b = f.base;
      var vento = Math.sin(t * .9) * .5 + .5;
      for (var k = 0; k < a.length; k += 3) {
        var x = b[k], z = b[k + 2];
        var u = (x + W / 2) / W, v = (z + L / 2) / L;               // 0..1
        var canto = Math.max(0, u + v - 1.45);                     // canto inferior direito
        var lado = Math.max(0, u - .82);                           // borda direita
        a[k + 1] = canto * canto * (.55 + vento * .22) * (f.i === 2 ? 1 : .55) + lado * lado * .12;
      }
      p.needsUpdate = true;
      f.m.geometry.computeVertexNormals();
    }
    folhas.forEach(function (f) { curvar(f, 0); });

    // furos com ilhós e a costura
    var XF = -W / 2 + .17, ZF = .58;
    [-ZF, ZF].forEach(function (z) {
      var ilhos = new T.Mesh(new T.CylinderGeometry(.06, .06, .012, 28), metal);
      ilhos.position.set(XF, TOPO + .02, z); ilhos.castShadow = true; autos.add(ilhos);
      var b = new T.Mesh(new T.CylinderGeometry(.03, .03, .014, 20), furo);
      b.position.set(XF, TOPO + .021, z); autos.add(b);
    });

    var Y = TOPO + .028;
    function tubo(pts, raio, seg) {
      var curva = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, 'centripetal');
      var geo = new T.TubeGeometry(curva, seg, raio, 10, false);
      var m = new T.Mesh(geo, fio); m.castShadow = true;
      m.userData.total = geo.index.count;
      autos.add(m);
      return m;
    }
    var nx = XF + .05, nz = 0;
    var linhas = [
      tubo([[XF, Y - .06, -ZF], [XF, Y, -ZF + .02], [XF + .03, Y + .006, -.3], [nx, Y + .016, nz]], .017, 40),
      tubo([[XF, Y - .06, ZF], [XF, Y, ZF - .02], [XF + .03, Y + .006, .3], [nx, Y + .016, nz]], .017, 40),
      tubo([[nx, Y + .02, nz], [nx + .2, Y + .03, -.12], [nx + .44, Y + .026, -.26], [nx + .56, Y + .02, -.12], [nx + .34, Y + .026, -.02], [nx + .02, Y + .022, nz]], .016, 60),
      tubo([[nx, Y + .02, nz], [nx + .18, Y + .03, .16], [nx + .36, Y + .026, .36], [nx + .52, Y + .02, .26], [nx + .3, Y + .026, .06], [nx + .02, Y + .022, nz]], .016, 60),
      tubo([[nx, Y + .012, nz], [nx + .26, Y + .008, -.36], [nx + .4, Y + .004, -.62], [nx + .36, Y, -.82]], .016, 40),
      // a ponta longa desce pela borda da folha e corre pela mesa até sair da tela
      tubo([[nx, Y + .012, nz], [nx + .22, Y + .008, .2], [nx + .5, Y + .004, .62], [nx + .66, Y, 1.1], [nx + .7, Y - .01, 1.47], [nx + .72, Y - .09, 1.56], [nx + .74, .012, 1.72], [nx + .66, .01, 1.98], [nx + .46, .01, 2.12], [nx + .3, .01, 2.08]], .017, 160)
    ];
    var no = new T.Mesh(new T.SphereGeometry(.034, 16, 12), fio);
    no.scale.set(1.3, .8, 1); no.position.set(nx, Y + .02, nz); no.castShadow = true; autos.add(no);

    // marca do carimbo na folha de cima
    var marca = new T.Mesh(new T.PlaneGeometry(1.02, .51), new T.MeshBasicMaterial({ map: tex(CV.carimbo), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    var HX = .32, HZ = -.18, HR = -.16;
    marca.rotation.set(-Math.PI / 2, 0, HR); marca.position.set(HX, topo.y + .004, HZ);
    marca.renderOrder = 2; autos.add(marca);

    /* ----- O carimbo ----- */
    var carimbo = new T.Group();
    var forma = new T.Shape(), cw = .56, ch = .3, r = .06;
    forma.moveTo(-cw + r, -ch); forma.lineTo(cw - r, -ch); forma.quadraticCurveTo(cw, -ch, cw, -ch + r);
    forma.lineTo(cw, ch - r); forma.quadraticCurveTo(cw, ch, cw - r, ch); forma.lineTo(-cw + r, ch);
    forma.quadraticCurveTo(-cw, ch, -cw, ch - r); forma.lineTo(-cw, -ch + r); forma.quadraticCurveTo(-cw, -ch, -cw + r, -ch);
    var baseGeo = new T.ExtrudeGeometry(forma, { depth: .2, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 4, curveSegments: 6 });
    baseGeo.rotateX(-Math.PI / 2);
    var base = new T.Mesh(baseGeo, laca); base.position.y = .06; carimbo.add(base);
    var bor = new T.Mesh(new T.BoxGeometry(cw * 2 - .02, .05, ch * 2 - .02), borracha); bor.position.y = .025; carimbo.add(bor);
    var anel = new T.Mesh(new T.CylinderGeometry(.17, .17, .07, 40), metal); anel.position.y = .32; carimbo.add(anel);
    var perfil = [[.15, 0], [.12, .1], [.1, .32], [.12, .52], [.19, .66], [.25, .79], [.24, .9], [.16, .97], [.001, 1]].map(function (p) { return new T.Vector2(p[0], p[1]); });
    var cabo = new T.Mesh(new T.LatheGeometry(perfil, 48), madeira); cabo.position.y = .35; carimbo.add(cabo);
    carimbo.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
    carimbo.rotation.y = HR;
    autos.add(carimbo);

    /* ----- Enquadramento ----- */
    var retrato = false;
    var camBase = new T.Vector3(), olharBase = new T.Vector3();
    function tamanho() {
      var w = alvo.clientWidth, h = alvo.clientHeight || 1;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      retrato = cam.aspect < .9;
      if (retrato) {
        var tablet = cam.aspect > .56;  // retrato largo (tablet): maço menor e mais alto, longe do texto de baixo
        autos.position.set(tablet ? .35 : .1, 0, tablet ? .3 : .62); autos.rotation.y = -.22;
        var dist = 9.6 / Math.max(cam.aspect, .42) * (tablet ? 1.08 : .7);
        camBase.set(0, dist * .92, dist * .4); olharBase.set(0, 0, .55);
      } else {
        autos.position.set(cam.aspect > 1.5 ? 1.6 : 1.15, 0, .5); autos.rotation.y = -.42;
        camBase.set(0, 8.1, 5.9); olharBase.set(0, 0, .15);
      }
      cam.updateProjectionMatrix();
    }
    tamanho();

    var rodando = false, pronto = false;
    if (window.ResizeObserver) new ResizeObserver(function () { tamanho(); if (!rodando && pronto) desenhar(performance.now()); }).observe(alvo);

    var t0 = 0, liberado = false;
    function liberar() { if (!liberado) { liberado = true; t0 = performance.now(); } }
    if (window.QR_hero || calmo) liberar(); else window.addEventListener('qr:hero', liberar, { once: true });
    setTimeout(liberar, 2400);

    var mx = 0, my = 0, smx = 0, smy = 0;
    if (!calmo) window.addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth - .5) * 2;
      my = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });

    var pontoMarca = new T.Vector3(), camPos = new T.Vector3(), olhar = new T.Vector3();
    function desenhar(agora) {
      var t = agora / 1000;
      var e = calmo ? 9 : (liberado ? (agora - t0) / 1000 : 0);
      var rol = calmo ? 0 : clamp(window.QR_rolagem || 0, 0, 1);
      smx += (mx - smx) * .06; smy += (my - smy) * .06;

      // entrada: capa e maço sobem, folhas caem uma a uma, depois a costura se faz
      var eBase = suave(faixa(e, 0, .7));
      capaM.scale.set(1, 1, 1); maco.scale.y = Math.max(.001, eBase);
      maco.position.y = .03 + ALT * eBase / 2;
      folhas.forEach(function (f, k) {
        var q = suave(faixa(e, .35 + k * .18, .95 + k * .18));
        var yy = f.y - (1 - eBase) * ALT;
        f.m.position.set(f.ox * q, yy + (1 - q) * 1.6, f.oz * q - (1 - q) * .4);
        f.m.rotation.set((1 - q) * .35, (1 - q) * (k % 2 ? .5 : -.4) + f.rz, 0);
        f.m.visible = q > 0;
      });
      if (!calmo && !celular) curvar(topo, t);
      var costura = suave(faixa(e, 1.25, 2.4));
      linhas.forEach(function (m, k) {
        var atraso = k < 2 ? 0 : k < 4 ? .25 : .45;
        var q = clamp((costura - atraso) / (1 - atraso), 0, 1);
        var n = Math.floor(m.userData.total * q / 60) * 60;
        m.geometry.setDrawRange(0, n);
        m.visible = n > 0;
      });
      no.visible = costura > .3;
      contato.material.opacity = .55 * eBase;

      // rolagem: o carimbo desce, bate, sobe; a câmera mergulha na marca
      var desce = suave(faixa(rol, .14, .44)), bate = faixa(rol, .44, .5), sobe = suave(faixa(rol, .56, .76));
      var hx = HX, hz = HZ, contatoY = topo.y + .006;
      var cy = lerp(lerp(5.2, 1.25, desce), contatoY, bate * bate);
      cy = lerp(cy, 6.5, sobe);
      carimbo.position.set(lerp(hx + 1.6, hx, desce) + sobe * 1.4, cy, lerp(hz - 3.2, hz, desce) - sobe * 2.4);
      carimbo.rotation.set(lerp(.5, 0, desce) - sobe * .4, HR + lerp(.7, 0, desce), lerp(-.3, 0, desce) + sobe * .3);
      carimbo.visible = rol > .12 && rol < .9;
      var batido = faixa(rol, .495, .52);
      marca.material.opacity = calmo ? .92 : batido * .92;
      var aperto = Math.sin(faixa(rol, .48, .58) * Math.PI);
      maco.scale.y *= 1 - aperto * .08;
      autos.position.y = -aperto * .012;

      // câmera: leve órbita com o mouse; no fim, mergulho até a marca do carimbo encher a tela
      var mergulho = suave(faixa(rol, .66, 1));
      autos.updateMatrixWorld();
      pontoMarca.set(HX, topo.y, HZ); autos.localToWorld(pontoMarca);
      camPos.copy(camBase); camPos.x += smx * .45; camPos.z += smy * .3;
      olhar.copy(olharBase);
      camPos.lerp(new T.Vector3(pontoMarca.x, pontoMarca.y + 1.05, pontoMarca.z + .32), mergulho);
      olhar.lerp(pontoMarca, mergulho);
      // tremor quando o carimbo bate
      var tremor = aperto * (1 - bate * .2) * .03;
      cam.position.set(camPos.x + Math.sin(t * 61) * tremor, camPos.y, camPos.z + Math.cos(t * 53) * tremor);
      cam.lookAt(olhar);
      mundo.rotation.y = calmo ? 0 : smx * .03 * (1 - mergulho);
      sol.target.position.copy(olharBase);
      renderer.render(cena, cam);
    }

    // compila os shaders em paralelo (quando o navegador permite) antes do primeiro quadro
    var compilar = renderer.compileAsync ? renderer.compileAsync(cena, cam).catch(function () {}) : Promise.resolve();
    compilar.then(pausa).then(comecar);

    var visivel = true, raf = 0;
    function loop(agora) { desenhar(agora); raf = requestAnimationFrame(loop); }
    function ligar() { if (pronto && !rodando && visivel && !document.hidden) { rodando = true; raf = requestAnimationFrame(loop); } }
    function desligar() { rodando = false; cancelAnimationFrame(raf); }
    function comecar() {
      pronto = true;
      tela.style.opacity = '1';
      alvo.classList.add('vivo');
      if (calmo) { desenhar(0); return; }
      new IntersectionObserver(function (ents) {
        visivel = ents[0].isIntersecting;
        visivel ? ligar() : desligar();
      }).observe(alvo);
      document.addEventListener('visibilitychange', function () { document.hidden ? desligar() : ligar(); });
      ligar();
    }
  }
})();
