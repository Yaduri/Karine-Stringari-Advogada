# Karine Stringari Advocacia: landing page

Site de uma página da advogada Karine Stringari (OAB/SP 449.119), em Jundiaí - SP. A área principal é direito de família, com atuação também em direito trabalhista, previdenciário e imobiliário.

O conceito é "tudo por escrito":
- fundo azul-marinho e papel frio;
- fio dourado que costura os autos;
- carimbos em tinta azul.

O topo tem um maço de folhas em 3D (three.js). Ao rolar a página:
1. o carimbo marca "Recebido";
2. a câmera mergulha na folha.

Depois vêm, nesta ordem:
- o manifesto;
- as áreas em pastas;
- as etapas penduradas num varal;
- a triagem, que monta a mensagem do WhatsApp numa ficha datilografada;
- o escritório;
- as dúvidas;
- o contato.

## Como abrir
Dê dois cliques no `index.html`. Não precisa instalar nada nem ter internet: fontes e bibliotecas (GSAP, ScrollTrigger, SplitText, Lenis e three.js) estão em `fonts/` e `vendor/`.

## Publicar no Cloudflare Pages
1. Workers & Pages > Create > Pages > Connect to Git.
2. Escolha este repositório.
3. Configure o build:
   - **Framework preset:** None
   - **Build command:** deixe vazio
   - **Build output directory:** `/`
4. Depois, em Custom domains, aponte o domínio (ex.: karinestringariadvogada.com.br).

## O que trocar
- `js/main.js`, bloco `CONFIG` no topo: WhatsApp, nome, horários (alimentam o "Aberto agora") e as situações da triagem.
- `index.html`: textos, áreas, contato, rodapé e os dois blocos JSON-LD (`LegalService` e `FAQPage`). O `FAQPage` repete as perguntas visíveis.
- `img/`: as fotos da Karine (`karine-*.webp`) foram recortadas do Instagram para a prévia. Troque pelos originais em alta resolução, mantendo os nomes.
- Cores: no `:root` do `css/estilo.css`.

## Regras da OAB
O site é informativo (Código de Ética e Disciplina e Provimento 205/2021 do CFOAB):
- não prometa resultado;
- não publique valores de honorários;
- não use depoimentos de clientes;
- não use termos de captação.

Mantenha nome e inscrição na OAB no rodapé.
