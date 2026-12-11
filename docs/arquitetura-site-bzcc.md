# Arquitetura do Site Bezerramos (`bzcc`)

Este documento descreve a arquitetura atual do site em Jekyll, detalhando sua estrutura de diretórios, fluxo de renderização, sistema dinâmico de multitemas, coleções de conteúdo e pipeline de ativos.

---

## 1. Visão Geral e Stack Atual

- **Gerador Estático:** Jekyll (hospedado via GitHub Pages).
- **Motor de Templates:** Liquid (`.html` em `_layouts/` e `_includes/`).
- **Estilização:** Sass/SCSS (`_sass/glitche/`) compilado para `assets/css/style.css`, combinado com CSS Custom Properties injetadas dinamicamente por página.
- **Conteúdo:** Arquivos Markdown (`.md`) com *Front Matter* YAML em `_posts/` e `_works/`, além de dados estruturados em `_data/*.yml`.
- **Interatividade Frontend:** jQuery, Isotope (grid masonry e filtros), imagesLoaded, Magnific Popup (modais de vídeo/imagem/música), Typed.js e SimpleJekyllSearch.

---

## 2. Estrutura de Diretórios

| Diretório / Arquivo | Função |
| :--- | :--- |
| `_config.yml` | Configurações globais, paginação (`/blog/page:num/`), coleção `works` (`/portfolio/:name/`), plugins (`jekyll-archives`, `jekyll-paginate`, `jekyll-feed`, `jekyll-seo-tag`). |
| `_data/` | Dados estruturados em YAML: `themes.yml` (paletas), `content.yml` (textos de seções), `navigation.yml` (menu), `footer.yml`, `home.yml`, `saibamais.yml`, `settings.yml`, `ui-text.yml`. |
| `_layouts/` | Templates estruturais de página (`default`, `home`, `builder`, `portfolio`, `blog`, `post`, `page`, `archive`, `saibamais`). |
| `_includes/` | Componentes reutilizáveis: cabeçalho, rodapé, sidebar, players (`youtubePlayer`, `vimeoPlayer`, `spotifytrack`, `spotifyplaylist`, `embedIG`) e seções modulares (`section-*`). |
| `_posts/` | **48 artigos** de blog em Markdown (`YYYY-MM-DD-slug.md`). |
| `_works/` | **25 projetos** de portfólio em Markdown (`slug.md`). |
| `_sass/glitche/` | Arquitetura de estilos (`setting.scss`, `basic.scss`, `layout.scss`, `sidebar.scss`). |
| `assets/` | CSS compilado, scripts JS, fontes e mídias otimizadas (`.webp` + fallback `.jpg`/`.png`). |

---

## 3. Fluxo de Renderização e Layouts

Todas as páginas herdam de `_layouts/default.html`, que monta a casca HTML (`<head>`, `<header>`, `.wrapper`, `<footer>`, moldura `.line` e `scripts.html`).

- **Home (`_layouts/home.html`):** Renderiza a seção hero (`section-home.html`) com altura `100dvh` e subtítulo animado.
- **Page Builder (`_layouts/builder.html`):** Usado por páginas como `curriculo.html`. Lê a lista `sections:` do *Front Matter* (ex.: `about,resume,skills,services,clients`) e inclui dinamicamente cada `_includes/section-<nome>.html`.
- **Portfólio (`_layouts/portfolio.html`):** Lista os itens de `_works/` em grid Isotope (`.box-items.portfolio-items`), com filtros por categoria e suporte a popups de imagem, vídeo, música e texto.
- **Blog (`_layouts/blog.html`) e Posts (`_layouts/post.html`):** Paginação de `_posts/` em grid Isotope e renderização de artigo individual com comentários Disqus carregados sob demanda (`IntersectionObserver`).
- **Arquivos (`_layouts/archive.html`):** Gerado pelo `jekyll-archives` para `/categories/:name/` e `/tags/:name/`.

---

## 4. Sistema de Multitemas (Temas por Página)

O diferencial visual do site funciona sem duplicar CSS compilado:

- **Definição (`_data/themes.yml`):** Cada tema (ex.: `default`, `matapau`, `armazemparaiba`, `adm`, `colores`, `temas&condicoes`, `alice`) define um dicionário com `primary`, `active`, `extra_active`, `text`, `background`, `border`, `cabepe_color`, `cabepe_opacity`, `cabepe_shadow`, `blotico_font`, `blotico_color` e `image`.
- **Injeção (`_layouts/default.html`):** Cada página ou post declara `theme: nome_do_tema` no *Front Matter* (padrão: `default`). O layout lê `site.data.themes[selected_theme]` e injeta:
  - Carregamento condicional da Google Font correspondente (`Poppins`, `Raleway`, `Lora`, `Montserrat`, `Roboto`).
  - Bloco `<style>:root { ... }</style>` sobrescrevendo variáveis CSS globais (`--primary-color`, `--background-color`, `--border-color`, `--blotico-font`, etc.).
- **Consumo (`_sass/glitche/`):** Todo o SCSS referencia essas variáveis CSS (`var(--active-color)`, `var(--border-color)`), permitindo que uma mesma folha de estilo mude completamente de identidade visual por página.

---

## 5. Pipeline de Mídia e Performance

- **Formato Dual (`<picture>`):** Imagens de portfólio, blog, sobre e clientes usam `<picture>` com `<source type="image/webp">` e fallback `.jpg`/`.png`.
- **Prevenção de Layout Shift (CLS) e Isotope:**
  - Os primeiros 6 cards carregam com `loading="eager"`; os demais usam `loading="lazy" decoding="async"`.
  - O CSS reserva proporções fixas (`aspect-ratio: 1/1` no portfólio, `340/280` em clientes e `53/45` no blog).
  - O `imagesLoaded` dispara `$container.isotope('layout')` progressivamente conforme cada imagem termina de carregar.
- **Scripts:** Plugins em `_includes/scripts.html` carregam com `defer`, e chamadas em `assets/js/glitche-scripts.js` possuem guardas defensivas (`if ($.fn.<plugin>)`).
