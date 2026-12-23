# Translation Core — old → new mapping

Reference for the pure-English translation of the shared core modules. Covers ONLY these files (already translated):

- `public/lib/biblioteca.mjs`
- `public/lib/perguntas.mjs`
- `public/lib/icones.mjs`
- `public/lib/escritor.mjs`
- `public/lib/ajustes.mjs`
- `public/lib/segmentos.mjs`

`public/lib/seg-*.mjs` were deliberately NOT edited. `segmentos.mjs` now imports `SEGMENTS` (renamed) and looks up
segment bundle keys by the new segment ids, with fallback `other`. Until the seg files are updated, every key is missing
and is listed in `MISSING`.

All files pass `node --check`. Runtime exports verified: 89 questions, 6 groups, 82 icons, 27 palettes, 34 segments, 18
fonts, 16 adjustment questions, 40 colors.

---

## 1. Exported symbols old → new (per file)

### `biblioteca.mjs`

| old | new |
|---|---|
| `SEGMENTOS` | `SEGMENTS` |
| `PERSONALIDADES` | `PERSONALITIES` |
| `PUBLICOS` | `AUDIENCES` |
| `OBJETIVOS` | `OBJECTIVES` |
| `CANAIS` | `CHANNELS` |
| `PRECO` | `PRICES` |
| `PRECO_ROT` | `PRICE_LABELS` |
| `PRECO_FATOR` | `PRICE_FACTOR` |
| `MATURIDADE` | `MATURITY` |
| `MATURIDADE_ROT` | `MATURITY_LABELS` |
| `MATURIDADE_ANOS` | `MATURITY_YEARS` |
| `ANGULOS` | `ANGLES` |
| `HEROS` | `HEROES` |
| `TITULOS` | `TITLES` |
| `CTAS` | `CTAS` |
| `ESTILOS_IMG` | `IMAGE_STYLES` |
| `DENSIDADE` | `DENSITY` |
| `DENSIDADE_ROT` | `DENSITY_LABELS` |
| `BOTOES` | `BUTTONS` |
| `CANTOS` | `CORNERS` |
| `TEXTURAS` | `TEXTURES` |
| `SECOES` | `SECTIONS` |
| `SELOS` | `SEALS` |
| `PALETAS` | `PALETTES` |
| `FONTES` | `FONTS` |
| `FORMAS` | `SHAPES` |
| `DISPOSICOES` | `LAYOUTS` |
| `ESTILOS_LOGO` | `LOGO_STYLES` |
| `CAIXAS` | `NAME_CASES` |
| `SLOGANS` | `SLOGANS` |
| `PAPEIS_POST` | `POST_ROLES` |
| `FORMATOS` | `FORMATS` |
| `ESTILOS_CAR` | `CAROUSEL_STYLES` |
| `GANCHOS` | `HOOKS` |
| `FUNDOS` | `BACKGROUNDS` |
| `PAPEIS_ITEM` | `ITEM_ROLES` |
| `LEGENDAS` | `CAPTIONS` |
| `CTAS_POST` | `POST_CTAS` |
| `OFERTAS` | `OFFERS` |
| `EMOJIS` | `EMOJIS` |
| `EMOJIS_ROT` | `EMOJI_LABELS` |
| `TIPOS_EMAIL` | `EMAIL_TYPES` |
| `ASSUNTOS` | `SUBJECTS` |
| `CABECALHOS_EMAIL` | `EMAIL_HEADERS` |
| `HEROS_EMAIL` | `EMAIL_HEROES` |
| `BLOCOS_EMAIL` | `EMAIL_BLOCKS` |
| `CTAS_EMAIL` | `EMAIL_CTAS` |
| `ASSINATURAS` | `SIGNATURES` |
| `BANNERS_ASS` | `SIGNATURE_BANNERS` |
| `CONCEITOS_AD` | `AD_CONCEPTS` |
| `TITULOS_AD` | `AD_TITLES` |
| `ESTILOS_AD` | `AD_STYLES` |
| `CTAS_AD` | `AD_CTAS` |
| `SELOS_AD` | `AD_SEALS` |
| `ANIMACOES_AD` | `AD_ANIMATIONS` |
| `CIDADES` | `CITIES` |
| `MESES` | `MONTHS` |

### `perguntas.mjs`

| old | new |
|---|---|
| `CONTEXTO` | `CONTEXT` |
| `estado` | `state` |
| `GRUPOS` | `GROUPS` |
| `PERGUNTAS` | `QUESTIONS` |
| `META` | `META` |
| `TOTAL` | `TOTAL` |
| `POR_GRUPO` | `PER_GROUP` |
| `CONTEXTO_ROTA` | `ROUTE_CONTEXT` |
| `ROTA` | `ROUTE` |
| `TIPOS_COMANDO` | `COMMAND_TYPES` |
| `ALVOS` | `TARGETS` |
| `ROT_ALVO` | `TARGET_LABELS` |
| `PAINEL_ALVO` | `TARGET_PANEL` |
| `perguntasComando` | `commandQuestions` |
| `estadoComando` | `commandState` |

Internal helpers renamed: `choice` (kept), `score` (kept), `noul` → `yesNo` (the protocol type string `'noul'` is
unchanged), `montar` → `build`.

### `icones.mjs`

| old | new |
|---|---|
| `ICONES` | `ICONS` |
| `ICONE` | `ICON` |
| `UI` | `UI` |
| `svgIcone` | `svgIcon` |

Internal: `r2`→`round2`, `estrela`→`star`, `raios`→`rays`, `engrenagem`→`gear`, `LISTA`→`LIST`,
`ICONE_SVG`→`iconSvg`. `svgIcon(body, { size, stroke, width, fill, cls, extra })` (was
`svgIcone(miolo, { size, stroke, sw, fill, cls, extra })`).

### `escritor.mjs`

| old | new |
|---|---|
| `LIMITE_TOKENS` | `TOKEN_LIMIT` |
| `CAMPOS` | `FIELDS` |
| `montarPrompt` | `buildPrompt` |
| `lerCampos` | `readFields` |

Internal: `s` (kept), `semAcento`→`stripAccents`, `RE_LINHA`→`LINE_RE`, `ECO`→`ECHO`, `campoDe`→`fieldFor`,
`cortar`→`truncate`, `limparValor`→`cleanValue`.

### `ajustes.mjs`

| old | new |
|---|---|
| `PECAS` | `PIECES` |
| `ELEMENTOS` | `ELEMENTS` |
| `PROPS` | `PROPS` (values changed; see §5) |
| `LIMIAR` | `THRESHOLD` |
| `LIMIAR_MODO` | `MODE_THRESHOLD` |
| `LIMIAR_ONDE` | `WHERE_THRESHOLD` |
| `CORES` | `COLORS` |
| `COR` | `COLOR` |
| `CORES_MARCA` | `BRAND_COLORS` |
| `normalizarHex` | `normalizeHex` |
| `misturar` | `mixColors` |
| `luminancia` | `luminance` |
| `lerCores` | `readColors` |
| `lerMarca` | `readBrand` |
| `resolverCor` | `resolveColor` |
| `PERGUNTAS_AJUSTE` | `ADJUSTMENT_QUESTIONS` |
| `IDS_AJUSTE` | `ADJUSTMENT_IDS` |
| `perguntasAjuste` | `adjustmentQuestions` |
| `idAjuste` | `adjustmentId` |
| `interpretarAjustes` | `interpretAdjustments` |
| `modoDoComando` | `commandMode` |
| `rotuloAjuste` | `adjustmentLabel` |

Internal renames: `LISTA_CORES`→`COLOR_LIST`, `hex2` (kept), `rgb` (kept), `doRgb`→`fromRgb`,
`hslParaHex`→`hslToHex`, `tomDoDegrade`→`gradientTone`, `semAcento`→`stripAccents`, `norm`→`normalize`,
`RE_COR`→`COLOR_RE`, `RE_FORTE_FUNDO`→`BACKGROUND_KEYWORD_RE`, `RE_FORTE_TEXTO`→`TEXT_KEYWORD_RE`,
`RE_CONTEINER`→`CONTAINER_RE`, `ultimaForte`→`lastKeyword`, `primeiraForte`→`firstKeyword`,
`posicaoDaCor`→`colorPosition`, `escolha`→`choice`, `criteriosCor`→`colorCriteria`, `probs`→`probabilities`,
`pPedido`→`requestProbability`, `melhor`→`best`, `arred`→`round2`, `ordenarPecas`→`sortPieces`,
`pecasDoComando`→`commandPieces`, `FATOR`→`SIZE_FACTOR`, `ORDEM_PROPS`→`PROP_ORDER`,
`NOME_POR_HEX`→`NAME_BY_HEX`, `nomeCor`→`colorName`, `FUNDO_DE`→`BACKGROUND_LABELS`,
`EM_ONDE`→`WHERE_LABELS`, `COR_DE`→`TEXT_COLOR_LABELS`, `NOME_PECA`→`PIECE_NAMES`.

### `segmentos.mjs`

| old | new |
|---|---|
| `PACOTES` | `PACKS` |
| `FALTANDO` | `MISSING` |

Imports `SEGMENTS` from `./biblioteca.mjs`; local `todos` → `all`, fallback key `outro` → `other`.

---

## 2. Generic object field renames

Applied across the library entries, questions, icons, adjustments:

| old | new | where |
|---|---|---|
| `rotulo` | `label` | every option, group, meta entry, field, adjustment |
| `opcoes` | `options` | question defs and `META` entries |
| `texto` | `text` | titles, ctas, slogans, hooks, captions, post ctas, subjects, ad titles, offer emails |
| `para` | `for_whom` | `AUDIENCES` entries |
| `ic` | `icon` | `CTAS` entries |
| `c` | `colors` | `PALETTES` entries |
| `f` | `font` | `FONTS` entries |
| `n` | `number` | `POST_ROLES` |
| `fmts` | `formats` | `POST_ROLES`, `HOOKS` |
| `papel` | `role` | `HOOKS` (numeric 1/2/3) |
| `e` | `emoji` | `POST_CTAS` |
| `i` | `index` | `ITEM_ROLES` |
| `curta` | `short` | `OFFERS` |
| `frase` | `sentence` | `OFFERS` |
| `tipos` | `types` | `SUBJECTS` |
| `conceitos` | `concepts` | `AD_TITLES` |
| `nome` | `name` | `CITIES`, `FONTS` config, `COLORS`, `BRAND_COLORS` |
| `sinonimos` | `synonyms` | `COLORS` |
| `chave` | `key` | `BRAND_COLORS` |
| `uf` | `region` | `CITIES` |
| `ddd` | `area_code` | `CITIES` |
| `prep` | `preposition` | `CITIES` |

Font config object (`FONTS[n].font`) key renames:

| old | new |
|---|---|
| `disp` | `display` |
| `dw` | `display_weight` |
| `body` | `body` |
| `logo` | `logo` |
| `lw` | `logo_weight` |
| `tr` | `tracking` |
| `lt` | `letter_spacing` |
| `caixa` | `uppercase` |
| `nome` | `name` |
| `emb` | `embedded` |
| `ital` | `italic` |
| `scriptLogo` | `script_logo` |
| `typewriter` | `typewriter` |
| `mono` | `mono` |

Palette config object (`PALETTES[n].colors`) keys unchanged: `bg, surf, ink, muted, pri, sec, acc`.

Placeholder renames inside hook/subject/ad-title texts (renderers that fill `{...}` must use the new names):

| old | new |
|---|---|
| `{nome}` | `{name}` |
| `{em_cidade}` | `{in_city}` |
| `{produto}` | `{product}` |
| `{ang}` | `{angle}` |
| `{Ang}` | `{Angle}` |
| `{para_publico}` | `{for_audience}` |
| `{oferta_curta}` | `{short_offer}` |
| `{preco}` | `{price}` |
| `{preco0}` | `{price0}` |
| `{itens_lower}` | `{items_lower}` |
| `{mes}` | `{month}` |
| `{dica_t}` | `{tip_title}` |
| `{num_v}` | `{num_sales}` |
| `{num_r}` | `{num_reviews}` |
| `{Cat}` | `{Category}` |
| `{item}`, `{item0}`, `{item3}`, `{slogan}`, `{e1:…}` | unchanged |

---

## 3. Library option ID old → new

### Segments (`SEGMENTS`)
`hamburgueria`→`burger_shop` · `pizzaria`→`pizzeria` · `ayam`→`fried_chicken` · `restaurante`→`restaurant` ·
`cafeteria`→`coffee_shop` · `confeitaria`→`confectionery` · `saudavel`→`healthy_food` · `bar`→`bar` ·
`eventos`→`events` · `hospedagem`→`lodging` · `fotografia`→`photography` · `moda`→`fashion` ·
`estetica`→`aesthetic_clinic` · `salao`→`beauty_salon` · `barbearia`→`barbershop` · `odontologia`→`dentistry` ·
`saude`→`health_clinic` · `psicologia`→`psychology` · `nutricao`→`nutrition` · `academia`→`gym` ·
`bemestar`→`wellness` · `pet`→`pet_shop` · `consultoria`→`consulting` · `contabilidade`→`accounting` ·
`advocacia`→`law` · `marketing`→`marketing` · `tecnologia`→`technology` · `idiomas`→`language_school` ·
`cursos`→`courses` · `imobiliaria`→`real_estate` · `arquitetura`→`architecture` · `reformas`→`renovation` ·
`oficina`→`auto_repair` · `outro`→`other`

### Personalities (`PERSONALITIES`)
`rebelde`→`rebel` · `sofisticada`→`sophisticated` · `acolhedora`→`welcoming` (label fixed from "She's a good girl.") ·
`divertida`→`fun` · `natural`→`natural` · `especialista`→`specialist` · `moderna`→`modern` ·
`tradicional`→`traditional` · `energetica`→`energetic` · `delicada`→`delicate` · `ludica`→`playful` (label fixed from "Lúdica")

### Audiences (`AUDIENCES`)
`jovens`→`young` · `familias`→`families` · `casais`→`couples` · `mulheres`→`women` · `homens`→`men` ·
`empresas`→`companies` · `criancas`→`children` · `tutores`→`pet_owners` · `premium`→`high_income` ·
`maduros`→`fifty_plus` · `geral`→`general`

### Objectives (`OBJECTIVES`)
`vender_online`→`sell_online` (label fixed to "Sell online") · `delivery`→`delivery` ·
`agendar`→`booking` · `orcamento`→`quotes` · `leads`→`leads` (label fixed from "Can not open message" to "Capture leads") ·
`visitar`→`store_visits` · `redes`→`followers`

### Channels (`CHANNELS`)
`whatsapp`→`whatsapp` · `instagram`→`instagram` · `site`→`site` · `apps`→`apps` · `telefone`→`phone` ·
`presencial`→`in_person` · `linkedin`→`linkedin`

### Price (`PRICES`)
`PRICE_LABELS`: `['popular', 'accessible', 'medium', 'premium', 'luxury']` (unchanged ids, English).
`PRICE_FACTOR`: `[0.72, 0.86, 1, 1.35, 1.9]` (unchanged).

### Maturity (`MATURITY`)
`MATURITY_LABELS`: `['starting', 'new', 'a few years', 'consolidated', 'traditional']` (unchanged ids).
`MATURITY_YEARS`: `[0, 1, 4, 10, 28]` (unchanged).

### Angles (`ANGLES`)
`qualidade`→`quality` · `rapidez`→`speed` · `preco`→`price` · `experiencia`→`experience` ·
`exclusividade`→`exclusivity` · `conveniencia`→`convenience` · `confianca`→`trust` · `resultado`→`results` ·
`comunidade`→`community`

### Heroes (`HEROES`)
`split`→`split` · `central`→`central` · `cinema`→`cinema` · `editorial`→`editorial` · `cartoes`→`cards` ·
`minimal`→`minimal` · `ludico`→`playful` · `formulario`→`form` · `mosaico`→`mosaic`

### Titles (`TITLES`)
`frango`→`chicken` · `atitude`→`attitude` · `volume`→`volume` · `regras`→`rules` · `detalhes`→`details` ·
`lembrada`→`memorable` · `raro`→`rare` · `casa`→`home` · `bairro`→`neighborhood` · `cuidado`→`care` ·
`feliz`→`happy` · `sorrir`→`smile` · `natureza`→`nature` · `leveza`→`lightness` · `confiar`→`trust` ·
`especialistas`→`experts` · `solucao`→`solution` · `simples`→`simple` · `futuro`→`future` ·
`tradicao`→`tradition` · `artesanal`→`handmade` · `nivel`→`level` · `energia`→`energy` ·
`delicadeza`→`delicacy` · `versao`→`version` · `brincando`→`play` · `aventuras`→`adventures` ·
`transformacao`→`transformation` · `tempo`→`time` · `vontade`→`craving` · `saudade`→`longing`

### CTAs (`CTAS`) and CTA icon ids (`CTAS[n].icon`)
`pedir_whats`→`order_whatsapp` · `pedir_delivery`→`order_delivery` · `comprar`→`buy_now` · `agendar`→`schedule` ·
`avaliacao`→`free_assessment` · `orcamento`→`request_quote` · `especialista`→`talk_to_expert` ·
`reservar`→`book_table` · `aula`→`trial_class` · `visitar`→`directions` · `seguir`→`follow` ·
`material`→`download` · `cardapio`→`view_menu`

Icon values: `whats`→`whats` · `moto`→`delivery` · `sacola`→`shopping_bag` · `calendario`→`calendar` ·
`doc`→`doc` · `pin`→`pin` · `insta`→`insta`

### Image styles (`IMAGE_STYLES`)
`flat`→`flat` · `linha`→`line_art` · `vidro`→`glass` · `geometrico`→`geometric` · `retro`→`retro` ·
`organico`→`organic` · `adesivo`→`stickers`

### Density (`DENSITY`)
`DENSITY_LABELS`: `['minimum', 'airy', 'balanced', 'complete', 'dense']` (unchanged ids).

### Buttons (`BUTTONS`)
`pilula`→`pill` · `suave`→`soft` · `reto`→`straight` · `contorno`→`outline` · `bloco`→`shadow_block` ·
`gradiente`→`gradient`

### Corners (`CORNERS`)
`retos`→`sharp` · `suaves`→`soft` · `redondos`→`round`

### Textures (`TEXTURES`)
`nenhuma`→`none` · `grao`→`grain` · `pontos`→`dots` · `linhas`→`lines`

### Sections (`SECTIONS`)
`cardapio`→`menu` · `servicos`→`services` · `planos`→`plans` · `como_funciona`→`how_it_works` ·
`agendamento`→`booking` · `delivery`→`delivery` · `depoimentos`→`testimonials` ·
`antes_depois`→`before_after` · `equipe`→`team` · `sobre`→`about` · `galeria`→`gallery` ·
`numeros`→`numbers` · `clientes`→`client_logos` · `faq`→`faq` · `localizacao`→`location` ·
`lead`→`lead_capture`

### Seals (`SEALS`)
`nota`→`rating` · `prazo`→`speed` · `tradicao`→`heritage` · `garantia`→`guarantee`

### Palettes (`PALETTES`)
`dallas`→`dallas` · `rock`→`rock` · `terra`→`terracotta` · `italiano`→`italian` · `nude`→`nude` ·
`luxo`→`luxury` · `vinho`→`wine` · `salvia`→`sage` · `menta`→`mint` · `tropical`→`tropical` ·
`cafe`→`coffee` · `pastel`→`pastel` · `candy`→`candy` · `clinico`→`clinical` · `lavanda`→`lavender` ·
`corporativo`→`corporate` · `noite`→`night` · `floresta`→`forest` · `neon`→`neon` · `criativo`→`creative` ·
`coral`→`coral` · `energia`→`energy` · `amarelo`→`yellow` · `pink`→`pink` · `mediterraneo`→`mediterranean` ·
`retro`→`retro` · `mono`→`mono`

### Fonts (`FONTS`)
`didone`→`didone` · `editorial`→`editorial` · `streetfood`→`streetfood` · `poster`→`poster` ·
`geometrica`→`geometric` · `tecnica`→`technical` · `humanista`→`humanist` · `arredondada`→`rounded` ·
`script`→`script` · `slab`→`slab` · `vintage`→`vintage` · `classica`→`classic` · `spa`→`spa` ·
`grotesca`→`grotesque` · `brutalista`→`brutalist` · `retro`→`retro` · `artistica`→`artistic` ·
`manuscrita`→`handwritten`

### Shapes (`SHAPES`)
`circulo`→`circle` · `quadrado`→`rounded_square` · `hexagono`→`hexagon` · `escudo`→`shield` · `selo`→`seal` ·
`folha`→`leaf` · `nenhuma`→`none`

### Layouts (`LAYOUTS`)
`horizontal`→`horizontal` · `empilhado`→`stacked` · `emblema`→`badge` · `monograma`→`monogram` ·
`assinatura`→`signature`

### Logo styles (`LOGO_STYLES`)
`classico`→`classic` · `palavra`→`wordmark` · `bloco`→`block` · `carimbo`→`stamp` ·
`monograma`→`monogram` · `bauhaus`→`bauhaus` · `poster`→`poster` · `manuscrito`→`handwritten` ·
`app`→`app` · `organico`→`organic`

### Name cases (`NAME_CASES`, was `CAIXAS`)
`alta`→`uppercase` · `titulo`→`title_case` · `baixa`→`lowercase`

### Slogans (`SLOGANS`)
`frango`→`chicken` · `memoria`→`memory` · `alma`→`soul` · `seu_dia`→`your_day` · `qualidade`→`quality` ·
`cuidado`→`care` · `simples`→`simple` · `paixao`→`passion` · `confianca`→`trust` · `crescer`→`grow` ·
`bem_estar`→`wellbeing` · `tradicao`→`tradition` · `volume`→`volume` · `arte`→`art` ·
`sua_casa`→`your_home` · `merece`→`deserve` · `energia`→`energy` · `beleza`→`beauty` ·
`aventura`→`adventure` · `durar`→`last` · `gostoso`→`tasty` · `precisao`→`precision` ·
`parceria`→`partnership` · `natural`→`natural` · `classico`→`classic` · `momentos`→`moments` ·
`lar`→`home`

### Post roles (`POST_ROLES`)
`atrair`→`attract` · `vender`→`sell` · `relacionar`→`relate`
(`n`→`number`; `fmts`→`formats`; `rotulo`→`label`)

### Formats (`FORMATS`)
`manifesto`→`manifesto` · `motivos`→`reasons` · `apresentacao`→`presentation` · `historia`→`story` ·
`vitrine`→`showcase` · `oferta`→`offer` · `passo_a_passo`→`step_by_step` · `comparativo`→`comparison` ·
`perguntas`→`faq` · `depoimentos`→`testimonials` · `bastidores`→`behind_the_scenes` ·
`antes_depois`→`before_after` · `dica`→`tip`

`POST_ROLES` formats arrays use the new ids:
- attract: `['manifesto', 'reasons', 'presentation', 'story']`
- sell: `['showcase', 'offer', 'step_by_step', 'comparison']`
- relate: `['faq', 'testimonials', 'behind_the_scenes', 'before_after', 'tip']`

### Carousel styles (`CAROUSEL_STYLES`)
`editorial`→`editorial` · `impacto`→`impact` · `minimal`→`minimal` · `colagem`→`collage` ·
`luxo`→`luxury` · `tech`→`tech`

### Hooks (`HOOKS`)
`chegou`→`arrived` · `prazer`→`nice_to_meet` · `conheca`→`meet` · `nao_e_so`→`more_than` ·
`compromisso`→`commitment` · `acreditamos`→`we_believe` · `segredo`→`secret` · `motivos`→`reasons` ·
`por_que`→`why` · `comecou`→`how_it_began` · `por_tras`→`behind` · `feito_para`→`made_for` ·
`diferente`→`different` · `so_hoje`→`today_only` · `primeira`→`first_time` · `ultima`→`last_call` ·
`preco`→`price` · `vontade`→`craving` · `completo`→`full_menu` · `vale`→`worth_it` ·
`agenda`→`open_schedule` · `vagas`→`spots_left` · `como`→`how_to` · `orcamento`→`quote` ·
`minutos`→`minutes` · `comum`→`common_way` · `ganha`→`benefits` · `dizem`→`what_they_say` ·
`volta`→`come_back` · `obrigado`→`thank_you` · `duvidas`→`questions` · `mito`→`myth` ·
`sabia`→`did_you_know` · `dica`→`tip` · `erro`→`mistake` · `salve`→`save_post` · `rotina`→`routine` ·
`equipe`→`team` · `antes`→`before_after` · `transforma`→`transformation`

Texts that contained Portuguese were fully translated (e.g. `primeira`: `Primeira vez? Ganhe {oferta_curta}` →
`First time? Get {short_offer}`; `obrigado`: `{num_v} {num_r} Thanks!` → `{num_sales} {num_reviews} Thank you!`;
`seu_dia`: `Our way, your day.`). `HOOKS[n].formats` also uses the new format ids.

### Backgrounds (`BACKGROUNDS`)
`solido`→`solid` · `gradiente`→`gradient` · `escuro`→`dark` · `claro`→`light` · `padrao`→`pattern` ·
`cena`→`illustration`

### Item roles (`ITEM_ROLES`, was `PAPEIS_ITEM`)
`carro_chefe`→`best_seller` · `premium`→`premium` · `entrada`→`entry` · `novidade`→`new`
(`i`→`index`)

### Captions (`CAPTIONS`)
`curta`→`short` · `historia`→`story` · `lista`→`list` · `pergunta`→`question` · `urgencia`→`urgency` ·
`educativa`→`educational`

### Post CTAs (`POST_CTAS`)
`bio`→`bio` · `direct`→`direct` · `whats`→`whats` · `comenta`→`comment` · `salva`→`save` ·
`marca`→`tag` · `agenda`→`schedule`

### Offers (`OFFERS`)
`cupom10`→`coupon10` · `frete`→`free_delivery` · `avaliacao`→`free_assessment` · `aula`→`free_class` ·
`diagnostico`→`free_diagnosis` · `brinde`→`treat` · `pacote`→`package` · `sobremesa`→`dessert` ·
`nenhuma`→`none`

### Emojis (`EMOJIS` / `EMOJI_LABELS`)
Labels `['none', 'few', 'moderate', 'many']` unchanged.

### Email types (`EMAIL_TYPES`)
`boas_vindas`→`welcome` · `newsletter`→`newsletter` · `promocao`→`promotion` ·
`lancamento`→`launch` · `reengajamento`→`reengagement`

### Email subjects (`SUBJECTS`)
`presente`→`gift` · `primeiro`→`first` · `feliz`→`happy` · `mes`→`month` ·
`bastidores`→`behind_the_scenes` · `dica`→`tip` · `so_hoje`→`today_only` ·
`ultimas`→`final_hours` · `item`→`item` · `chegou`→`arrived` · `primeira_mao`→`first_hand` ·
`saudade`→`miss_you` · `volta`→`come_back`
`types` arrays now use new `EMAIL_TYPES` ids: `['welcome']`, `['welcome','promotion']`,
`['promotion']`, `['launch']`, `['reengagement']`, etc.

### Email headers (`EMAIL_HEADERS`)
`faixa`→`band` · `menu`→`menu` · `central`→`centered` · `fino`→`thin_bar`

### Email heroes (`EMAIL_HEROES`)
`ilustracao`→`illustration` · `tipografico`→`typographic` · `cupom`→`coupon` · `produto`→`product` ·
`carta`→`letter`

### Email blocks (`EMAIL_BLOCKS`)
`produtos`→`products` · `depoimento`→`testimonial` · `passos`→`steps` · `dica`→`tip` ·
`numeros`→`numbers` · `prazo`→`deadline`

### Email CTAs (`EMAIL_CTAS`)
`pedido`→`order` · `agendar`→`schedule` · `desconto`→`discount` · `catalogo`→`catalog` ·
`conversar`→`talk` · `conhecer`→`discover`

### Signature layouts (`SIGNATURES`)
`classica`→`classic` · `empilhada`→`stacked` · `banner`→`banner` · `minimal`→`minimal` ·
`cartao`→`card`

### Signature banners (`SIGNATURE_BANNERS`)
`oferta`→`offer` · `slogan`→`slogan` · `avaliacao`→`rating` · `agenda`→`booking` · `nenhum`→`none`

### Ad concepts (`AD_CONCEPTS`)
`oferta`→`offer` · `produto`→`product` · `marca`→`brand` · `prova`→`social_proof` ·
`urgencia`→`urgency` · `local`→`local` · `novidade`→`new`

### Ad titles (`AD_TITLES`)
`oferta1`→`offer_1` · `oferta2`→`offer_2` · `produto1`→`product_1` · `produto2`→`product_2` ·
`produto3`→`product_3` · `marca1`→`brand_1` · `marca2`→`brand_2` · `prova1`→`proof_1` ·
`prova2`→`proof_2` · `urg1`→`urgency_1` · `urg2`→`urgency_2` · `local1`→`local_1` · `novo1`→`new_1`
`concepts` arrays use new `AD_CONCEPTS` ids.

### Ad styles (`AD_STYLES`)
`produto`→`product` · `tipografico`→`typographic` · `split`→`split` · `cupom`→`coupon` ·
`premium`→`premium` · `depoimento`→`testimonial`

### Ad CTAs (`AD_CTAS`)
`peca`→`order` · `agende`→`schedule` · `compre`→`buy` · `desconto`→`discount` · `saiba`→`learn` ·
`fale`→`talk` · `ver`→`see`

### Ad seals (`AD_SEALS`)
`frete`→`free_delivery` · `nota`→`rating` · `novo`→`new` · `hoje`→`today` · `garantia`→`guarantee` ·
`nenhum`→`none`

### Ad animations (`AD_ANIMATIONS`)
`sequencia`→`sequence` · `revelar`→`reveal` · `pulso`→`pulse` · `estatico`→`static`

### Cities (`CITIES`)
City names unchanged (all already English). Only keys renamed: `nome`→`name`, `uf`→`region`, `ddd`→`area_code`,
`prep`→`preposition`.

### Months (`MONTHS`)
Names unchanged (`january` … `december`).

### Icons (`ICONS`, from `icones.mjs`)
`burger`→`burger` · `ayam`→`fried_chicken` · `galo`→`rooster` · `pizza`→`pizza` · `cafe`→`coffee` ·
`cupcake`→`cupcake` · `talheres`→`cutlery` · `cloche`→`cloche` · `chef`→`chef` · `tigela`→`bowl` ·
`taca`→`wine_glass` · `caneca`→`mug` · `sorvete`→`ice_cream` · `trigo`→`wheat` · `chama`→`flame` ·
`folha`→`leaf` · `muda`→`sprout` · `maca`→`apple` · `tesoura`→`scissors` · `bigode`→`mustache` ·
`poste`→`barber_pole` · `gota`→`drop` · `brilho`→`sparkle` · `flor`→`flower` · `lotus`→`lotus` ·
`dente`→`tooth` · `coracao`→`heart` · `pulso`→`pulse` · `estetoscopio`→`stethoscope` · `cruz`→`health_cross` ·
`mente`→`mind` · `maos`→`hands` · `halter`→`dumbbell` · `pata`→`paw` · `osso`→`bone` · `gato`→`cat` ·
`grafico`→`chart` · `maleta`→`briefcase` · `lampada`→`lamp` · `balanca`→`scales` ·
`calculadora`→`calculator` · `escudo`→`shield` · `engrenagem`→`gear` · `codigo`→`code` ·
`foguete`→`rocket` · `megafone`→`megaphone` · `alvo`→`target` · `conversa`→`chat` · `livro`→`book` ·
`capelo`→`graduation_cap` · `lapis`→`pencil` · `globo`→`globe` · `estrela`→`star` · `casa`→`home` ·
`chave`→`key` · `predio`→`building` · `compasso`→`compass` · `martelo`→`hammer` · `rolo`→`paint_roller` ·
`ferramenta`→`wrench` · `carro`→`car` · `cabide`→`hanger` · `camiseta`→`tshirt` · `sacola`→`shopping_bag` ·
`loja`→`storefront` · `etiqueta`→`price_tag` · `diamante`→`diamond` · `coroa`→`crown` · `camera`→`camera` ·
`aliancas`→`rings` · `balao`→`balloon` · `presente`→`gift` · `cama`→`bed` · `sol`→`sun` · `onda`→`wave` ·
`montanha`→`mountain` · `aviao`→`paper_plane` · `guitarra`→`guitar` · `nota`→`music_note` · `raio`→`lightning` ·
`relogio`→`clock` · `moto`→`delivery_motorcycle`

### Icon UI map (`UI` in `icones.mjs`)

| old key | new key |
|---|---|
| `whats` | `whats` |
| `moto` | `delivery` (references icon `delivery_motorcycle`) |
| `sacola` | `shopping_bag` |
| `calendario` | `calendar` |
| `doc` | `doc` |
| `pin` | `pin` |
| `insta` | `insta` |
| `seta` | `arrow` |
| `check` | `check` |
| `estrela` | `star` |
| `telefone` | `phone` |
| `mais` | `plus` |
| `relogio` | `clock` |
| `web` | `web` |
| `coracao` | `heart` |
| `comentario` | `comment` |
| `enviar` | `send` |
| `salvar` | `save` |

### Colors (`COLORS`, `COLOR`, from `ajustes.mjs`)
`branco`→`white` · `creme`→`cream` · `bege`→`beige` · `cinza_claro`→`light_gray` · `cinza`→`gray` ·
`grafite`→`charcoal` · `preto`→`black` · `prateado`→`silver` · `vermelho`→`red` · `vinho`→`burgundy` ·
`coral`→`coral` · `rosa`→`pink` · `rosa_claro`→`light_pink` · `pink`→`hot_pink` · `laranja`→`orange` ·
`terracota`→`terracotta` · `pessego`→`peach` · `amarelo`→`yellow` · `amarelo_claro`→`light_yellow` ·
`mostarda`→`mustard` · `dourado`→`gold` · `verde`→`green` · `verde_claro`→`light_green` ·
`verde_escuro`→`dark_green` · `verde_limao`→`lime_green` · `verde_menta`→`mint_green` ·
`verde_oliva`→`olive_green` · `salvia`→`sage_green` · `turquesa`→`turquoise` · `azul`→`blue` ·
`azul_claro`→`light_blue` · `azul_marinho`→`navy_blue` · `azul_petroleo`→`deep_teal` · `ciano`→`cyan` ·
`roxo`→`purple` · `lilas`→`lilac` · `marrom`→`brown` · `cafe`→`coffee_brown` · `caramelo`→`caramel` ·
`nude`→`nude`

Color entry fields: `id, name, hex, synonyms`. All hex values unchanged.

### Brand colors (`BRAND_COLORS`)

| old key | new key | `key` (palette field) |
|---|---|---|
| `cor_da_marca` | `brand_color` | `pri` |
| `cor_secundaria_da_marca` | `brand_secondary_color` | `sec` |
| `cor_de_destaque_da_marca` | `brand_accent_color` | `acc` |

Entry fields: `{ key, name, jev }` (was `chave, nome, jev`).

---

## 4. `perguntas.mjs`

### Groups (`GROUPS`)

| old id | new id | old label | new label | old panel | new panel |
|---|---|---|---|---|---|
| `entender` | `understand` | Understanding | Understanding | `todos` | `all` |
| `site` | `site` | Site | Site | `site` | `site` |
| `marca` | `brand` | Brand identity | Brand identity | `marca` | `brand` |
| `posts` | `carousels` | Carousels | Carousels | `posts` | `carousels` |
| `email` | `email` | Marketing email | Marketing email | `email` | `email` |
| `anuncios` | `ads` | Ads | Ads | `anuncios` | `ads` |

Group object fields: `{ id, label, icon, panel }` (was `id, rotulo, icone, painel`).
`PER_GROUP` counts: `{ understand: 10, site: 28, brand: 8, carousels: 22, email: 14, ads: 7 }`. `TOTAL` = 89.

### `META` entry shape
`meta[qid] = { group, label, type, options, free }` (was `{ grupo, rotulo, tipo, opcoes, livre }`).

### Question IDs old → new (with group)

**understand** (old group `entender`):
| old | new |
|---|---|
| `seg` | `segment` |
| `pers` | `personality` |
| `pub` | `audience` |
| `obj` | `objective` |
| `canal` | `channel` |
| `preco` | `price` |
| `mat` | `maturity` |
| `dif` | `difference` |
| `oferta` | `offer` |
| `emoji` | `emojis` |

**site**:
| old | new |
|---|---|
| `hero` | `hero` |
| `titulo` | `title` |
| `cta` | `cta` |
| `img` | `illustration` |
| `dens` | `density` |
| `btn` | `button` |
| `cantos` | `corners` |
| `textura` | `texture` |
| `sec_cardapio` | `section_menu` |
| `sec_servicos` | `section_services` |
| `sec_planos` | `section_plans` |
| `sec_como_funciona` | `section_how_it_works` |
| `sec_agendamento` | `section_booking` |
| `sec_delivery` | `section_delivery` |
| `sec_depoimentos` | `section_testimonials` |
| `sec_antes_depois` | `section_before_after` |
| `sec_equipe` | `section_team` |
| `sec_sobre` | `section_about` |
| `sec_galeria` | `section_gallery` |
| `sec_numeros` | `section_numbers` |
| `sec_clientes` | `section_client_logos` |
| `sec_faq` | `section_faq` |
| `sec_localizacao` | `section_location` |
| `sec_lead` | `section_lead_capture` |
| `selo_nota` | `seal_rating` |
| `selo_prazo` | `seal_speed` |
| `selo_tradicao` | `seal_heritage` |
| `selo_garantia` | `seal_guarantee` |

**brand** (old group `marca`):
| old | new |
|---|---|
| `paleta` | `palette` |
| `fonte` | `font_pair` |
| `icone` | `icon` |
| `forma` | `shape` |
| `disp` | `layout` |
| `caixa` | `name_case` |
| `estilo` | `style` |
| `slogan` | `slogan` |

**carousels** (old group `posts`):
| old | new |
|---|---|
| `car_estilo` | `carousel_style` |
| `p1_fmt` | `carousel1_format` |
| `p1_hook` | `carousel1_hook` |
| `p1_ang` | `carousel1_angle` |
| `p1_bg` | `carousel1_background` |
| `p1_item` | `carousel1_item` |
| `p1_leg` | `carousel1_caption` |
| `p1_cta` | `carousel1_cta` |
| `p2_fmt` | `carousel2_format` |
| `p2_hook` | `carousel2_hook` |
| `p2_ang` | `carousel2_angle` |
| `p2_bg` | `carousel2_background` |
| `p2_item` | `carousel2_item` |
| `p2_leg` | `carousel2_caption` |
| `p2_cta` | `carousel2_cta` |
| `p3_fmt` | `carousel3_format` |
| `p3_hook` | `carousel3_hook` |
| `p3_ang` | `carousel3_angle` |
| `p3_bg` | `carousel3_background` |
| `p3_item` | `carousel3_item` |
| `p3_leg` | `carousel3_caption` |
| `p3_cta` | `carousel3_cta` |

**email**:
| old | new |
|---|---|
| `em_tipo` | `email_type` |
| `em_assunto` | `email_subject` |
| `em_cabecalho` | `email_header` |
| `em_hero` | `email_hero` |
| `em_cta` | `email_cta` |
| `em_b_produtos` | `email_block_products` |
| `em_b_depoimento` | `email_block_testimonial` |
| `em_b_passos` | `email_block_steps` |
| `em_b_dica` | `email_block_tip` |
| `em_b_numeros` | `email_block_numbers` |
| `em_b_prazo` | `email_block_deadline` |
| `ass_layout` | `signature_layout` |
| `ass_banner` | `signature_banner` |
| `ass_pessoa` | `signature_signer` |

Inline `signature_signer` options: `lider`→`leader`, `atendimento`→`front_desk`, `equipe`→`team`.

**ads** (old group `anuncios`):
| old | new |
|---|---|
| `ad_conceito` | `ad_concept` |
| `ad_titulo` | `ad_title` |
| `ad_estilo` | `ad_style` |
| `ad_cta` | `ad_cta` |
| `ad_selo` | `ad_seal` |
| `ad_fundo` | `ad_background` |
| `ad_anim` | `ad_animation` |

### Question def shape
`choice(...)` returns `{ q, options }` (was `{ q, opcoes }`). `score(...)` returns `{ q, options }`.
`yesNo(...)` (was `noul`) returns `{ q, options: null }`; `q.type` stays `'noul'`.

### Command routing (`ROUTE`, `ROUTE_CONTEXT`, etc.)
`ROUTE` fields: `tipo`→`type`, `alvo`→`target`.
`ROUTE.type.criteria` option IDs:
`descrever_negocio`→`describe_business` · `comando_de_edicao`→`edit_command` · `desfazer`→`undo` ·
`fixar`→`lock` · `outra`→`other`.
`ROUTE.target.criteria` option IDs:
`logo`→`logo` · `cores`→`colors` · `fontes`→`fonts` · `slogan`→`slogan` · `site`→`site` ·
`posts`→`carousels` · `email`→`email` · `anuncios`→`ads` · `tudo`→`all` · `nenhum`→`none`.

`COMMAND_TYPES` (was `TIPOS_COMANDO`): `['edit_command', 'undo', 'lock']`.

`TARGETS` (was `ALVOS`):
```js
{
  logo: ['style', 'icon', 'shape', 'layout', 'name_case'],
  colors: ['palette'],
  fonts: ['font_pair'],
  slogan: ['slogan'],
  site: ['hero', 'title', 'cta', 'illustration', 'button', 'corners', 'texture'],
  carousels: ['carousel_style', 'carousel1_format', 'carousel1_hook', 'carousel1_background',
              'carousel2_format', 'carousel2_hook', 'carousel2_background',
              'carousel3_format', 'carousel3_hook', 'carousel3_background'],
  email: ['email_type', 'email_subject', 'email_header', 'email_hero', 'email_cta', 'signature_layout', 'signature_banner'],
  ads: ['ad_concept', 'ad_title', 'ad_style', 'ad_cta', 'ad_seal', 'ad_background', 'ad_animation'],
}
```

`TARGET_LABELS` (was `ROT_ALVO`):
`{ logo: 'logo', colors: 'colors', fonts: 'fonts', slogan: 'slogan', site: 'site', carousels: 'carousels', email: 'e-mail', ads: 'ads', all: 'all', none: '—' }`.

`TARGET_PANEL` (was `PAINEL_ALVO`):
`{ logo: 'brand', colors: 'brand', fonts: 'brand', slogan: 'brand', site: 'site', carousels: 'carousels', email: 'email', ads: 'ads' }`.

`commandQuestions(target, current)` (was `perguntasComando(alvo, atuais)`): generated criteria use option id
`keep` (was `manter`).

`state(text)` (was `estado(texto)`) returns `{ person_speech, context }` (was `{ fala_da_pessoa, contexto }`).

`commandState(description, command, current)` (was `estadoComando(descricao, comando, atuais)`) returns:
`{ business_description, person_command, current_choices, context }` (was
`{ descricao_do_negocio, comando_da_pessoa, escolhas_de_hoje, contexto }`). `current_choices` keys are the new
question labels (`META[q].label`).

---

## 5. `escritor.mjs`

`CAMPOS` → `FIELDS`; `LIMITE_TOKENS` → `TOKEN_LIMIT` (640); `montarPrompt` → `buildPrompt`;
`lerCampos` → `readFields`.

Field IDs (`FIELDS[i].id`) old → new (labels `HEADLINE/SUBHEAD/ABOUT/CAPTION1..3/SUBJECT/PREHEADER/EMAIL/AD_HEADLINE/SLOGAN`
unchanged):

| old | new |
|---|---|
| `titulo` | `title` |
| `subtitulo` | `subtitle` |
| `sobre` | `about` |
| `legenda1` | `caption1` |
| `legenda2` | `caption2` |
| `legenda3` | `caption3` |
| `assunto` | `subject` |
| `preheader` | `preheader` |
| `email` | `email` |
| `anuncio` | `ad_headline` |
| `slogan` | `slogan` |

Field object shape: `{ id, label, max, desc }` (was `{ id, rotulo, max, desc }`).

`buildPrompt(speech, d)` (was `montarPrompt(fala, d)`): `d` keys renamed:
`nome`→`name`, `segmento`→`segment`, `cidade`→`city`, `personalidade`→`personality`,
`publico`→`audience`, `objetivo`→`objective`, `preco`→`price`, `diferencial`→`difference`,
`cta`→`cta`, `oferta`→`offer`, `emojis`→`emojis`, `email`→`email`, `anuncio`→`ad`,
`posts[i].formato`→`format`, `posts[i].gancho`→`hook`.

`readFields(text)` returns `{ fields, current }` (was `{ campos, atual }`).

Parser now accepts English labels only: `HEADLINE`, `SUBHEAD`, `ABOUT`, `CAPTION1/2/3`, `SUBJECT`,
`PREHEADER`/`PRE-HEADER`, `EMAIL`/`E-MAIL`, `AD_HEADLINE`/`ADHEADLINE`, `SLOGAN`. Portuguese alternatives were removed.
`ECHO` regex and the multiline continuation for `email`/`about` were updated accordingly.

---

## 6. `ajustes.mjs`

### Adjustment question IDs old → new
| old | new |
|---|---|
| `aj_modo` | `adj_mode` |
| `aj_pecas` | `adj_pieces` |
| `aj_fundo` | `adj_background` |
| `aj_fundo_onde` | `adj_background_where` |
| `aj_cor1` | `adj_color1` |
| `aj_cor2` | `adj_color2` |
| `aj_direcao` | `adj_direction` |
| `aj_caixa` | `adj_box` |
| `aj_tamanho` | `adj_size` |
| `aj_peso` | `adj_weight` |
| `aj_espaco` | `adj_spacing` |
| `aj_cor_texto` | `adj_text_color` |
| `aj_sombra` | `adj_shadow` |
| `aj_italico` | `adj_italic` |
| `aj_alinhamento` | `adj_alignment` |
| `aj_onde` | `adj_where` |

`ADJUSTMENT_IDS` = those 16 keys. `adjustmentQuestions()` returns `ADJUSTMENT_QUESTIONS`.

### Adjustment option ID old → new (per question)

**`adj_mode`**: `biblioteca`→`library` · `ajuste`→`adjustment` · `ambos`→`both` · `nenhum`→`none`

**`adj_pieces`**: `nao_diz`→`not_said` · `site`→`site` · `posts`→`carousels` · `email`→`email` ·
`anuncios`→`ads` · `todas`→`all`

**`adj_background`**: `nao_pedido`→`not_requested` · `solida`→`solid` · `degrade`→`gradient` ·
`escurecer`→`darken` · `clarear`→`lighten`

**`adj_background_where`**: `pagina`→`page` · `topo`→`header` · `secoes`→`sections` ·
`cartoes`→`cards` · `botoes`→`buttons` · `menu`→`menu` · `rodape`→`footer`

**`adj_color1` / `adj_color2`**: all color ids per §3 Colors, plus `nenhuma`→`none`

**`adj_direction`**: `nao_diz`→`not_said` · `vertical`→`vertical` · `horizontal`→`horizontal` ·
`diagonal`→`diagonal` · `radial`→`radial`

**`adj_box`**: `nao_pedido`→`not_requested` · `maiusculas`→`uppercase` · `minusculas`→`lowercase` ·
`capitalizada`→`title_case` · `normal`→`normal`

**`adj_size`**: `nao_pedido`→`not_requested` · `bem_menor`→`much_smaller` · `menor`→`smaller` ·
`maior`→`larger` · `bem_maior`→`much_larger`

**`adj_weight`**: `nao_pedido`→`not_requested` · `negrito`→`bold` · `fino`→`light`

**`adj_spacing`**: `nao_pedido`→`not_requested` · `amplo`→`wide` · `junto`→`tight`

**`adj_text_color`**: `nenhuma`→`none` · `claras`→`lighter` · `escuras`→`darker` + all color ids

**`adj_shadow`**: `nao_pedido`→`not_requested` · `com`→`with` · `sem`→`without`

**`adj_italic`**: `nao_pedido`→`not_requested` · `sim`→`yes` · `nao`→`no`

**`adj_alignment`**: `nao_pedido`→`not_requested` · `centro`→`center` · `esquerda`→`left`

**`adj_where`**: `tudo`→`all` · `titulos`→`headings` · `textos`→`body` · `botoes`→`buttons` ·
`cartoes`→`cards` · `topo`→`header` · `menu`→`menu` · `rodape`→`footer`

### `PIECES` (was `PECAS`)
`['site', 'carousels', 'email', 'ads']` (old: `['site', 'posts', 'email', 'anuncios']`)

### `ELEMENTS` (was `ELEMENTOS`)
`['page', 'header', 'sections', 'cards', 'buttons', 'headings', 'body', 'menu', 'footer', 'all']`
(old: `['pagina', 'topo', 'secoes', 'cartoes', 'botoes', 'titulos', 'textos', 'menu', 'rodape', 'tudo']`)

### `PROPS`
| old | new |
|---|---|
| `fundo` | `background` |
| `caixa` | `box` |
| `tamanho` | `size` |
| `peso` | `weight` |
| `espaco` | `spacing` |
| `cor_texto` | `text_color` |
| `sombra` | `shadow` |
| `italico` | `italic` |
| `alinhamento` | `alignment` |

### Adjustment object schema
Old: `{ id, prop, pecas, elemento, valor, rotulo, comando, p }`
New: `{ id, prop, pieces, element, value, label, command, p }`

- `id = adjustmentId(prop, pieces, element)` → `` `${prop}|${pieces.join('+')}|${element}` ``
  (examples: `'background|site|page'`, `'box|site+carousels+email+ads|all'`)
- `prop`: one of `PROPS`
- `pieces`: array in `PIECES` order (`site, carousels, email, ads`)
- `element`: one of `ELEMENTS`
- `p`: rounded probability 0..1
- `label`: generated by `adjustmentLabel(adjustment, names)`
- `command`: original sentence

`value` shapes by prop:

| prop | value |
|---|---|
| `background` | `{ type: 'solid' \| 'gradient' \| 'darken' \| 'lighten', colors: [hex, …], direction: 'vertical' \| 'horizontal' \| 'diagonal' \| 'radial' }` |
| `box` | `'uppercase' \| 'lowercase' \| 'title_case' \| 'normal'` |
| `size` | numeric factor: `0.85` (much smaller) · `0.93` (smaller) · `1.1` (larger) · `1.22` (much larger) |
| `weight` | `'bold' \| 'light'` |
| `spacing` | `'wide' \| 'tight'` |
| `text_color` | `'light' \| 'dark' \| { color: '#rrggbb' }` |
| `shadow` | `'with' \| 'without'` |
| `italic` | `'yes' \| 'no'` |
| `alignment` | `'center' \| 'left'` |

### `commandMode` (was `modoDoComando`)
Input params: `{ type, answers, adjustments, hasLibrary }` (was `{ tipo, answers, ajustes, temBiblioteca }`).
Returns one of `'library'`, `'adjustment'`, `'both'`, `'none'` (old returned `'biblioteca'`, `'ajuste'`, `'ambos'`, `'nenhum'`).

### Input/return shapes of color helpers
- `readColors(sentence)` returns array of `{ hex, start, end, raw, role }`, `role` is `'background' | 'text' | null`
  (was `{ hex, ini, fim, bruto, papel }` with `'fundo' | 'texto' | null`).
- `readBrand(brand)` accepts `{ colors: { bg, surf, ink, muted, pri, sec, acc } }` and returns `{ colors }` or `null`
  (was `{ cores }`).
- `resolveColor(id, brand)` returns `{ hex, name }` or `null`.
- `mixColors(a, b, t)`, `luminance(hex)`, `normalizeHex(hex)` behavior unchanged.

### Label tables / keywords
- Keyword regexes now English only (`background/bg/gradient/fade/backdrop`; `letters/text/fonts/headings/titles/...`;
  containers `buttons/header/footer/sections/page/cards/top/menu/bands/site/banner`).
- `adjustmentLabel` output uses `BACKGROUND_LABELS`, `WHERE_LABELS`, `TEXT_COLOR_LABELS`, `PIECE_NAMES`
  (e.g. `"Page background: green (all pieces)"`, `"All backgrounds: dark green → mint green gradient (horizontal)"`).

---

## 7. `icones.mjs` details

- Icon entry shape unchanged: `{ id, label, jev, svg }` (was `{ id, rotulo, jev, svg }`), with `jev` prefixed
  `` `${label}: ${jev}` ``.
- `ICON` is `Object.fromEntries(ICONS.map(i => [i.id, i]))`.
- `UI` keys per table in §3. `UI.delivery` resolves icon `delivery_motorcycle`, `UI.shopping_bag` resolves `shopping_bag`,
  `UI.star` uses internal `star(...)`.
- `svgIcon(body, { size = 24, stroke = 'currentColor', width = 1.8, fill = 'none', cls = '', extra = '' })`
  emits `stroke-width="${width}"`.
- `CTAS[n].icon` values now refer to `UI` keys (`whats`, `delivery`, `shopping_bag`, `calendar`, `doc`, `pin`, `insta`).

---

## 8. `segmentos.mjs`

```js
import { SEGMENTS } from './biblioteca.mjs';
const all = { ...base, ...a, ...b, ...c, ...dallas };
export const PACKS = Object.fromEntries(SEGMENTS.map((s) => [s.id, all[s.id] || all.other]));
export const MISSING = SEGMENTS.map((s) => s.id).filter((id) => !all[id]);
```

---

## 9. Notes / semantic observations for downstream agents

1. **Consumers not yet updated** (out of scope): `server.mjs`, `public/js/app.mjs`, `contexto.mjs`, `site.mjs`,
   `site-arte.mjs`, `marca.mjs`, `logos.mjs`, `carrossel.mjs`, `carrossel-lam.mjs`, `email.mjs`, `anuncios.mjs`,
   `util.mjs`, `ajustes-css.mjs`, `ui/`, `public/index.html`, `lib/kit.mjs`, `lib/llm.mjs` — all still import old
   names and will fail until migrated. They must be updated to the names in this file.
2. **Segments**: `public/lib/seg-base.mjs`, `seg-a.mjs`, `seg-b.mjs`, `seg-c.mjs`, `seg-dallas.mjs` still export old
   segment keys. They must be renamed to the new `SEGMENTS` ids (`other`, `burger_shop`, `auto_repair`, …) and any
   cross-references to library ids inside them (e.g. `ang` keys, section keys, offer/product keys) updated too.
3. **API routes / files referenced in comments**: comments in `ajustes.mjs` now refer to `POST /api/command` and
   `dev/evaluate-adjustments.mjs`; those server paths/scripts were not renamed by this task. Update comments/routes
   consistently when translating `server.mjs`/`dev/`.
4. **Placeholders**: any string filler (`preencher`) in `contexto.mjs` and renderers must use the new placeholder names
   in §2 (`{name}`, `{in_city}`, `{short_offer}`, `{month}`, `{price}`, `{price0}`, `{items_lower}`, `{tip_title}`,
   `{num_sales}`, `{num_reviews}`, `{for_audience}`, `{product}`, `{angle}`, `{Angle}`, `{Category}`).
5. **Fixed bad/awkward labels**: `acolhedora` label "She's a good girl." → "Welcoming"; `ludica` "Lúdica" → "Playful";
   `leads` "Can not open message" → "Capture leads"; `hospedagem` "Pousada" → "Guesthouse"; `presencial` "Presidential"
   → "In person"; `heritage` label "Home time" → "Heritage"; various jev grammar and mistranslations fixed. Some
   user-visible template copy was also normalized for grammar/tone (e.g. slogans "Care you can see.", "Beauty that
   feels like you.", "Smart thinking that helps you grow.").
6. **Behavior preserved**: same 89 typed questions, same 6 groups, same counts per group, same option counts, same hex
   values, same thresholds, same IDs format `prop|pieces|element`, same `noul`/`choice`/`score` protocol types, same
   exclusion rules (`logo`/`slogan` targets return no adjustments; `adj_mode` gates), same empty-offer behavior.
