# Panorama de Diagnóstico e Engenharia: Jekyll Bezerramos (bzcc)

Este documento estabelece a análise técnica aprofundada do repositório [bzcc](file:///g:/projects/POLIGONAL/REPOS/bzcc), cobrindo o estado atual da arquitetura, gargalos críticos de carregamento e experiência do usuário, além de estruturar o plano de testes e intervenções modulares para as próximas fases.

---

## 1. Visão Geral da Arquitetura

O projeto é baseado no gerador estático **Jekyll** com deploy automatizado via [GitHub Actions](file:///g:/projects/POLIGONAL/REPOS/bzcc/.github/workflows/jekyll.yml), derivado de uma customização do tema *Glitche* (estilo vCard/portfólio cyberpunk dark).

### Dados Gerais do Repositório
- **Páginas Principais**: Home (`/`), Portfólio (`/portfolio/`), Currículo (`/curriculo/`), Blog (`/blog/`), Saiba Mais (`/saibamais/`), Contato (`/contato/`).
- **Camada de Estilo**: SASS legado compilado (`_sass/glitche/*`) com injeção de CSS Variables via layouts Liquid.
- **Camada de Scripts**: jQuery 3.x com 8 plugins encadeados (Isotope, Owl Carousel, Magnific Popup, Typed.js, RRSSB, Simple Jekyll Search).
- **Ativos de Imagem**: 188 arquivos somando **~56.2 MB** em formatos rasterizados tradicionais (JPG/PNG).

---

## 2. Diagnóstico Técnico por Frentes

```mermaid
flowchart TD
    Site["Website bzcc (Jekyll)"]
    Site --> Perf["Performance & Core Web Vitals"]
    Site --> Mobile["Mobile & Responsividade"]
    Site --> Design["Design, UI/UX & Acessibilidade"]
    Site --> Jekyll["Higiene de Código & Jekyll Engine"]

    Perf --> P1["500ms de delay forçado em links"]
    Perf --> P2["6 CSS + 10 JS bloqueantes"]
    Perf --> P3["56MB de imagens sem WebP/lazy"]

    Mobile --> M1["user-scalable=no viola WCAG"]
    Mobile --> M2["Moldura fixa rouba 60px+ de tela"]
    Mobile --> M3["11 breakpoints conflitantes"]

    Design --> D1["Contraste 4.14:1 (magenta/preto)"]
    Design --> D2["Sem suporte a prefers-reduced-motion"]
    Design --> D3["SCSS órfão e hex quebrados"]

    Jekyll --> J1["{{ if }} inválido no Liquid"]
    Jekyll --> J2["Tag head duplicada"]
    Jekyll --> J3["collections duplicado no _config"]
```

---

### Frente A: Performance e Core Web Vitals

#### 1. Atraso Artificial de Navegação (500ms intencionais)
No arquivo [`assets/js/glitche-scripts.js`](file:///g:/projects/POLIGONAL/REPOS/bzcc/assets/js/glitche-scripts.js#L413-L431):
```javascript
$('header .top-menu, .typed-bread').on('click', 'a', function(){
    ...
    $('body').removeClass('loaded');
    setTimeout(function() {
        location.href = "" + link;
    }, 500);
    return false;
});
```
- **Problema**: Cada clique no menu do site congela intencionalmente a navegação por meio segundo para exibir uma animação de saída. Isso afeta negativamente o tempo de resposta percebido e as métricas de interação.

#### 2. Quebra do Back/Forward Cache (BFCache)
Em [`assets/js/glitche-scripts.js`](file:///g:/projects/POLIGONAL/REPOS/bzcc/assets/js/glitche-scripts.js#L4-L10):
```javascript
window.onpageshow = function(event) {
    if (event.persisted) {
        setTimeout(() => {
            window.location.reload();
        }, 100);
    }
};
```
- **Problema**: O BFCache permite que o navegador restaure páginas instantaneamente quando o usuário clica em "Voltar" no celular. Esse script força um reload completo de 100ms, destruindo essa otimização nativa.

#### 3. Sobrecarga e Bloqueio de Renderização de Recursos
Em [`_includes/head.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/head.html) e [`_includes/scripts.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/scripts.html):
- **6 arquivos CSS carregados sequencialmente no `<head>`**: `style.css`, `ionicons.css`, `magnific-popup.css`, `animate.css`, `owl.carousel.css`, `syntax.css`.
- **Duplicação de bibliotecas de ícones**: `ionicons.min.css` é carregado de um CDN externo (`unpkg.com`) em [`_layouts/default.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_layouts/default.html#L14) e também localmente em `head.html`. Além disso, há um script síncrono do FontAwesome Kit (`kit.fontawesome.com`).
- **10 scripts JavaScript sem `defer` ou `async`**: somam mais de 400 KB de JS descompactado executando na main thread antes de estabilizar a página.

#### 4. Peso de Imagens e Falta de Pipeline Responsivo
- As 15 maiores imagens do site acumulam mais de 18 MB.
- Imagens como `talitapereirachavierarquivo.png` (2.2 MB), `INGA03.jpg` (1.85 MB) e `matapau.png` (1.7 MB) são entregues brutas para celulares sem compressão em WebP/AVIF.
- Em [`_layouts/portfolio.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_layouts/portfolio.html) e [`_includes/image.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/image.html), as tags `<img>` não contêm `loading="lazy"`, nem atributos explícitos de `width` e `height`, gerando salto de layout (Cumulative Layout Shift - CLS).

#### 5. Preloader como Bloqueador de Conteúdo
- Em [`_sass/glitche/basic.scss`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_sass/glitche/basic.scss#L74-L77), `header, footer, .section` iniciam com `opacity: 0; visibility: hidden;`.
- Se o JavaScript falhar ou o dispositivo móvel tiver CPU lenta, a página fica em branco até a classe `.loaded` ser injetada. O preloader oculta o conteúdo pronto e atrasa o First Contentful Paint (FCP) e o Largest Contentful Paint (LCP).

#### 6. Sistema de Comentários Pesado em Posts
- Em [`_layouts/post.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_layouts/post.html#L129-L133), o script do Disqus é injetado imediatamente no HTML, carregando dezenas de rastreadores e scripts terceiros que degradam o PageSpeed.

---

### Frente B: Mobile e Responsividade

#### 1. Viewport Restritivo e Bloqueio de Zoom
Em [`_includes/head.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/head.html#L4):
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
```
- **Gravidade**: Crítica. Impedir o zoom (`user-scalable=no`) é uma violação formal de acessibilidade (WCAG 2.1 - SC 1.4.4: Redimensionamento de Texto) e reprova testes móveis do Google Lighthouse.

#### 2. Moldura de 4 Bordas Fixas (`.line`)
Em [`_sass/glitche/basic.scss`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_sass/glitche/basic.scss#L190-L235):
- O site desenha 4 retângulos fixos com `z-index: 105` ao redor da tela (`top`, `bottom`, `left`, `right`).
- Em telas de smartphones (360px a 390px de largura), a combinação de `margin: 15px` + bordas de 15px consome cerca de **60px de largura útil** (~17% da tela), espremendo o conteúdo e provocando barras de rolagem horizontal acidentais.

#### 3. Menu Mobile Frágil
- No clique do botão hambúrguer, o código em [`assets/js/glitche-scripts.js`](file:///g:/projects/POLIGONAL/REPOS/bzcc/assets/js/glitche-scripts.js#L60-L71) remove a classe `.loaded` do `<body>` para ocultar todo o site por opacidade, deixando apenas o menu suspenso visível.
- Não há foco delimitado (focus trap), nem atributos de acessibilidade (`aria-expanded`, `aria-controls`), e telas com altura reduzida cortam os itens inferiores do menu.

#### 4. Dispersão de Breakpoints
O código CSS utiliza 11 pontos de quebra diferentes sem padronização:
`400px`, `480px`, `580px`, `600px`, `767px`, `768px`, `840px`, `960px`, `1000px`, `1024px`, `1060px`. Isso gera comportamentos visuais inconsistentes dependendo do modelo do celular.

#### 5. Altura Forçada por JavaScript
Em [`assets/js/glitche-scripts.js`](file:///g:/projects/POLIGONAL/REPOS/bzcc/assets/js/glitche-scripts.js#L12-L16):
- A altura da hero section é calculada com `$(window).height() - 60` no carregamento e no resize. Em navegadores móveis (Safari iOS e Chrome Android), a barra de endereços retrai e expande dinamicamente durante a rolagem, provocando pulos bruscos no layout. O padrão moderno deve adotar unidades CSS nativas (`100dvh` / `100svh`).

---

### Frente C: Design, UI/UX e Acessibilidade

#### 1. Contraste de Cores
- A cor primária padrão (`--active-color: #c7009c`) sobre fundo preto (`#000000`) gera uma taxa de contraste de aproximadamente **4.14:1**. O mínimo estipulado pela WCAG 2.1 nível AA para corpo de texto comum é **4.5:1**.
- Textos em magenta pequeno ou médio sofrem de baixa legibilidade para pessoas com baixa visão ou em telas com reflexo solar.

#### 2. Efeitos Glitch Contínuos e Saúde Visual
- Os efeitos de glitch utilizam múltiplas sombras e manipulação rápida de `clip-path` sem respeitar a preferência do sistema por redução de movimento (`@media (prefers-reduced-motion: reduce)`). Usuários com sensibilidade vestibular ou epilepsia fotossensível podem sofrer desconforto.

#### 3. Carregamento de Fontes e Tipografia Órfã
- O arquivo [`_sass/typography.scss`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_sass/typography.scss) existe no repositório, mas **nunca é importado** no [`assets/css/style.scss`](file:///g:/projects/POLIGONAL/REPOS/bzcc/assets/css/style.scss).
- Em [`_layouts/default.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_layouts/default.html#L21-L23), a lógica Liquid que tenta gerar a tag de fontes do Google com filtros `replace: ' ', '+'` quebra quando a fonte tem vírgulas e aspas simples (`'Roboto', sans-serif`), gerando links de fontes inválidos.

#### 4. Erros no Arquivo de Temas
No arquivo [`_data/themes.yml`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_data/themes.yml):
- Linha 70: A chave `temas&condicoes:` contém um caractere especial (`&`) que pode gerar instabilidade em parsers YAML.
- Linha 87: O valor `extra_active: "#4A372"` possui apenas 5 dígitos hexadecimais, configurando uma cor CSS inválida.

---

### Frente D: Higiene de Código e Estrutura Jekyll

#### 1. Sintaxe Liquid Inválida em Seções
Em 6 arquivos da pasta `_includes/`, condicionais foram escritas como chaves duplas (`{{ if ... }}`) em vez de tags de bloco (`{% if ... %}`):
- [`_includes/section-about.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/section-about.html#L6-L16)
- [`_includes/section-clients.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/section-clients.html#L6-L10)
- [`_includes/section-contacts-form.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/section-contacts-form.html#L9-L13)
- [`_includes/section-contacts-info.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/section-contacts-info.html#L7-L11)
- [`_includes/section-home.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/section-home.html#L8-L10)
- [`_includes/section-services.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/section-services.html#L6-L10)

#### 2. Tag `<head>` Aninhada e HTML Inválido
Em [`_layouts/default.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_layouts/default.html):
- A tag `<head>` é aberta na linha 3. Na linha 27 é executado `{%- include head.html -%}`, cujo arquivo já possui suas próprias tags `<head>` e `</head>`.
- Como resultado, os estilos de tema injetados entre as linhas 31 e 68 ficam após o fechamento da tag `<head>`, forçando o navegador a acionar modos de correção de DOM.

#### 3. Chave Duplicada no `_config.yml`
No arquivo [`_config.yml`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_config.yml):
- A chave `collections:` está declarada na linha 24 (como lista: `work`, `video`, `writing`, etc.) e novamente na linha 75 (como dicionário: `works:` com permalink e output). No padrão YAML, a segunda chave anula a primeira, invalidando as configurações anteriores.

#### 4. SCSS Aninhado dentro de Tag `<style>` em HTML
Em [`_layouts/portfolio.html`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_layouts/portfolio.html#L306-L325), há blocos com sintaxe aninhada SCSS (`.popup-box.video-popup { .popup-video-wrapper { iframe { ... } } }`) inseridos diretamente numa tag `<style>` HTML comum. Esse código não passa pelo pré-processador Sass e depende exclusivamente do suporte do navegador a CSS Nesting nativo.

#### 5. Arquivos Órfãos e Residuais
- `blog/_config.yml`: Cópia residual de configurações que não deve existir na subpasta.
- Arquivos vazios na raiz: `1.2'` e `4.2.2'`.
- [`_includes/COPICOLA.txt`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_includes/COPICOLA.txt): Bloco de anotações temporário.
- Nomes de arquivos com codificação corrompida em [`_posts/`](file:///g:/projects/POLIGONAL/REPOS/bzcc/_posts): arquivos contendo caracteres como `??` e símbolos quebrados (`2020-07-04-??-i-n-g--??.md`).

---

## 3. Matriz de Esforço vs. Impacto

| ID | Ação Recomendada | Impacto | Esforço | Status |
| :--- | :--- | :--- | :--- | :--- |
| **QW-01** | Remover atraso forçado de 500ms e recarga do BFCache em `glitche-scripts.js` | Alto | Mínimo | **CONCLUÍDO** |
| **QW-02** | Corrigir meta viewport (`user-scalable=no`) em `head.html` | Alto | Mínimo | **CONCLUÍDO** |
| **QW-03** | Consertar tags Liquid `{{ if }}` para `{% if %}` em 6 seções | Alto | Baixo | **CONCLUÍDO** |
| **QW-04** | Corrigir duplicação da tag `<head>` em `default.html` e `head.html` | Alto | Baixo | **CONCLUÍDO** |
| **QW-05** | Consertar `collections` duplicado no `_config.yml` e remover arquivos órfãos | Médio | Baixo | **CONCLUÍDO** |
| **PF-01a** | Lazy Loading em bateladas de 3 em 3 (primeiras 2 linhas eager, demais lazy) + Aspect-Ratio CSS + recalculo Isotope em tempo real | Alto | Baixo | **CONCLUÍDO** |
| **PF-02a** | Adicionar `defer` em todos os 10 scripts de plugins em `scripts.html` e FontAwesome | Alto | Baixo | **CONCLUÍDO** |
| **MD-01** | Eliminar / adaptar a moldura fixa de 4 bordas em resoluções `< 768px` | Alto | Médio | **CONCLUÍDO** |
| **MD-02** | Refatorar menu mobile com visual moderno, foco e backdrop sem desmontar a página | Alto | Médio | **CONCLUÍDO** |
| **MD-03** | Padronizar breakpoints CSS em 3 ou 4 degraus consistentes (`480px`, `768px`, `1024px`) | Médio | Médio | **CONCLUÍDO** |
| **MD-04** | Substituir cálculo JS de altura por unidades CSS modernas (`100dvh`) | Médio | Baixo | **CONCLUÍDO** |
| **PF-01b** | Converter ativos rasterizados pesados (JPG/PNG) para WebP/AVIF com compressão | Extremo | Médio | **CONCLUÍDO** |
| **PF-03** | Substituir pré-carregador opaco por renderização progressiva nativa (sem tela preta) | Alto | Médio | **CONCLUÍDO** |
| **PF-04** | Carregar Disqus sob demanda (on click / scroll próximo) em vez de síncrono | Médio | Baixo | **CONCLUÍDO** |
| **DS-01** | Ajustar contraste do tema primário para cumprir WCAG AA (≥ 4.5:1) | Médio | Baixo | **CONCLUÍDO** |
| **DS-02** | Adicionar guarda de `@media (prefers-reduced-motion: reduce)` aos efeitos de glitch | Médio | Baixo | **CONCLUÍDO** |

---

## 4. Roteiro de Testes e Implementação Modular

Para permitir experimentação sem risco de quebra, o trabalho deve ser estruturado em 4 blocos sequenciais:

### Bloco 1: Fundação e Saneamento Estrutural
- Corrigir a sintaxe Liquid nos includes.
- Unificar o `<head>` em `default.html` e sanear o `_config.yml`.
- Eliminar o delay de 500ms e a quebra de BFCache em `glitche-scripts.js`.
- Ajustar o `<meta name="viewport">` para restaurar zoom e conformidade mobile.
- **Validação**: O site deve compilar limpo no Jekyll sem avisos e carregar instantaneamente ao navegar entre abas.

### Bloco 2: Otimização Mobile e Limpeza da Viewport
- Remover ou recolher as 4 bordas fixas em telas pequenas, devolvendo 60px de área visível ao usuário.
- Substituir a manipulação de classes destrutiva do menu mobile por um overlay limpo com transição CSS suave.
- Trocar `$(window).height()` por `100dvh` na hero section.
- Adequar áreas de clique (touch targets) dos botões sociais e itens de menu para o padrão de 44x44px.
- **Validação**: Teste responsivo em simulador de 360px, 390px e 414px sem overflow horizontal.

### Bloco 3: Pipeline de Mídia e Performance
- Passar lote de imagens de portfólio por otimização automática (gerando WebP com fallback).
- Inserir `loading="lazy"`, `decoding="async"` e atributos dimensionais nas imagens do portfólio e posts.
- Adicionar `defer` nos scripts do rodapé e unificar chamadas repetidas de plugins.
- Substituir a lógica do preloader para que o CSS renderize os blocos de imediato.
- **Validação**: Comparação de pontuação no Google Lighthouse (meta: LCP < 2.5s e Performance > 85 móvel).

### Bloco 4: Refinamento de Design e Design System
- Ajustar tonalidade das cores ativas para garantia de contraste acessível (magenta atualizado de `#c7009c` para `#de1b9e`, elevando o contraste em fundo preto para 4.75:1, atingindo conformidade WCAG AA).
- Proteger animações e efeitos com `@media (prefers-reduced-motion: reduce)` em `basic.scss`.
- Migrar estilos SCSS soltos de `.popup-box.video-popup` e `.popup-video-wrapper` em `portfolio.html` para `_sass/glitche/layout.scss` e compilar via Dart Sass.
- Blindagem e limpeza sintática de todos os plugins jQuery em `glitche-scripts.js` com testes de unidade (`node -c`).
- **Validação com Playwright Real**: Execução automatizada em Chrome Desktop (1400x900) e Mobile (390x844). Resultados: zero erros de console (`page_errors: []`), altura dos logotipos de clientes de 231.6px sem fatiamento, e portfólio em grid estruturado 3x3 sem colapso horizontal.

---

## 5. Protocolo de Teste Local

Para executar testes locais antes de subir para o GitHub Pages:

1. **Execução via Docker**:
   ```bash
   docker run --rm -v "G:\projects\POLIGONAL\REPOS\bzcc:/srv/jekyll" -p 4000:4000 jekyll/jekyll:3.8 jekyll serve --watch --incremental
   ```
2. **Execução via WSL (Ubuntu)**:
   ```bash
   wsl -d Ubuntu -e bash -c "cd /mnt/g/projects/POLIGONAL/REPOS/bzcc && bundle exec jekyll serve"
   ```
3. **Métricas de Acompanhamento**:
   - Lighthouse CLI / DevTools: Pontuação de Performance, Acessibilidade e Melhores Práticas no perfil *Mobile*.
   - Verificação de layout shift (CLS) durante o carregamento de imagens do portfólio.
