# Design System para Rust com GPUI

A crate privada `reddb-io-design-system-gpui` é entregue por `ds-sync` a partir de um pin CalVer de `reddb-io/design-system`. No código Rust, importe `reddb_design_system_gpui`, seguindo a distinção entre nome do pacote e nome da biblioteca usada pelos crates do RedDB.

A entrega inclui por padrão as projeções nativas de Application e Marketing, os dois Color Schemes, todas as densidades e os arquivos da Brand do mesmo pin. O código da Product Application escolhe o tema inicial e a densidade de cada região. Os componentes usam GPUI Kit 0.11.0, Rust 1.100 ou posterior e, no Windows, MSVC com Desktop C++ Build Tools, Windows SDK e CMake.

## Consumir

Use `"framework": "gpui"` no manifesto e declare `base`, `app` ou `data`. A opção `["data"]` recebe os três Kits por herança. Depois do Sync, adicione ao `Cargo.toml` a dependência por caminho que a CLI imprime.

```toml
[dependencies]
reddb-io-design-system-gpui = { path = "vendor/design-system/rust/reddb-io-design-system-gpui", features = ["gpui-fast"] }
```

> **Performance:** ative sempre `features = ["gpui-fast"]` em aplicações desktop de produção para ligar o cache retido de sub-views e as otimizações de layout/renderização do GPUI Fast.

A escolha de Kit é independente do tema. Sem `styles`, a entrega inclui as duas direções e inicia em Application. Use `styles: ["marketing"]` ou `styles: ["application"]` no manifesto para incluir apenas uma. Pins antigos podem disponibilizar somente Application.

Com as duas projeções, use `appearance.set_theme(ThemeDirection::Marketing, cx)?;` e consulte `appearance.theme()`. A troca vale para as regiões que compartilham a mesma aparência e mantém o esquema, a densidade declarada, o movimento e o estado dos controles. Se o tema não estiver no pacote, a chamada retorna um erro e preserva o tema anterior.

Execute `reddb_design_system_gpui::run` para carregar o tema, as fontes, as marcas e os recursos estáticos (`reddb_design_system_gpui::Assets`) antes de abrir a primeira janela. Se a aplicação tiver ícones SVG próprios, registre-os compondo `Assets::with_custom(MeusIcones)` em `gpui::application().with_assets(...)`.

## Arquitetura de Alta Performance (120fps em Rust/GPUI)

O GPUI executa layout, hit-testing e pintura na **thread principal de UI** (assim como o Zed a 120fps), enquanto I/O, rede e parsing pesado ficam em background (Tokio / `cx.background_executor()`). Para manter o app liso no Windows, macOS e Linux:

1. **Quebre a janela em sub-views `Entity` independentes:** nunca renderize TitleBar, Sidebar, Thread/Workspace, Composer e Inspector dentro de uma única `Entity` monolítica. Com `features = ["gpui-fast"]`, cada `Entity` mantém cache retido e só o painel que realmente mudou re-renderiza ao chamar `cx.notify()`.
2. **Nunca use `cx.observe(&input, |_, _, cx| cx.notify())` na root view:** `InputState`/`TextareaState` notifica em cada piscar do cursor e troca de foco. Mantenha inputs em sub-views pequenas e reaja apenas aos `InputEvent` relevantes com `cx.subscribe_in`.
3. **Zero I/O síncrono na UI thread:** nunca chame `std::fs::write`/`read` (ex.: salvar preferências) dentro de `render()` ou callbacks de drag/resize do `SplitView`. Envie para uma task assíncrona com debounce no Tokio.
4. **Ícones estáticos com zero alocação por frame:** use `Assets::with_custom(...)` + `Icon::default().path("...")` em vez de `Icon::default().data(bytes)` / `svg().data(bytes)` (que aloca `Arc<[u8]>`, calcula hash dos bytes e formata chave de cache a cada frame).
5. **Virtualize listas acima de ~40 itens:** use `uniform_list` ou `list`. Dentro de `SidebarPanel`, habilite `.virtualized(true)` para que o painel limite a viewport com `overflow_hidden()` em vez de aninhar `overflow_y_scroll()`.
6. **Zero clones de coleções em `render()`:** leia timelines, mensagens e tabelas a partir de `Arc<[T]>` em vez de clonar `Vec<T>` a cada frame.
7. **Cores e hover pelo tema do DS:** nunca escreva `rgb(0x...)`/`rgba(0x...)` nem encadeie `.hover(...)` diretamente em `gpui_kit::component::button::Button` (`KitButton::render` já registra `.hover(...)` e entra em pânico em debug builds). Use `base::Button` e `appearance.palette()`.
8. **Use `mimalloc` como `#[global_allocator]` no binário Windows:** GPUI aloca e libera milhares de nós de layout por frame; substituir o `HeapAlloc` padrão do Windows por `mimalloc` (`#[global_allocator] static GLOBAL: mimalloc::MiMalloc = mimalloc::MiMalloc;`) reduz contenção e latência de alocação/liberação sem alterar código de UI.
9. **Valide automaticamente e meça o frame budget:** execute `npx ds-lint src` no diretório Rust do consumidor e rode o benchmark reproduzível da crate (`cargo run --release --features "gpui-fast,test-support" --example perf_budget`) mantendo telas complexas abaixo de **4 ms/frame** (e **< 1 ms/frame** ao digitar/passar o mouse).

Para uma aplicação Cargo nova, use o [exemplo Base](examples/quickstart.rs) como `src/main.rs` e execute `cargo run` na raiz da aplicação. Assim, o `Cargo.lock` e os artefatos de compilação ficam na aplicação, e o diretório vendorizado continua pronto para o próximo Sync.

O exemplo abre uma janela e liga um botão a um diálogo usando a API visual do RedDB. A aplicação fornece conteúdo, estado e eventos. A crate aplica a aparência aos seus componentes.

Clone `Appearance` entre janelas. Use `set_scheme` para trocar de esquema.
`appearance.source()` retorna a revisão e a Brand em uso.

Para usar uma configuração própria de aplicação GPUI, chame `Appearance::initialize` no callback de inicialização antes de abrir janelas.

- O Kit Base fornece controles, tipografia e papéis semânticos. Componentes locais recebem `&Appearance`.
- `base::Checkbox`, `base::Switch` e `base::RadioGroup` recebem a aparência, o estado atual e as ações da aplicação. A crate aplica os tokens, o foco e os estados visuais. O [exemplo Base de preferências](examples/choice_controls.rs) mostra o uso com um checkbox misto, um switch e opções de rádio com descrição e desabilitação.
- `base::Select` e `base::Combobox` oferecem escolha única com opções desabilitáveis. Os dois filtram por rótulo e aliases de `.keywords(...)` ao digitar. O menu pode ficar mais largo que o campo para exibir caminhos longos e cabe na largura da janela. A busca ignora acentos e aceita um erro por termo de quatro ou mais caracteres. Use `base::CollectionQuery::score` para aplicar a mesma regra a listas de comandos locais. Mantenha o controle no estado da view e use `selection()` para ler ou atualizar o valor e receber confirmações. O [exemplo de seleção](examples/selection_controls.rs) consome os dois componentes.
- `base::SearchSelect` permite selecionar vários valores. Use `new` para buscar localmente ou `remote` para fornecer as opções iniciais e uma função que devolve `Task<Result<Vec<SelectOption>, SharedString>>` por consulta. O app controla o transporte e a ordem dos resultados. Use `in_field` para renderizar, `values` para ler os IDs e `on_change` para reagir a cada escolha ou remoção.
- `base::Progress` e `base::RadialProgress` recebem um rótulo acessível e uma porcentagem de 0 a 100. Passe `None` quando o total ainda for desconhecido. Use `Tone` para indicar o significado do progresso. `base::Divider` separa conteúdo na horizontal ou na vertical. O [exemplo de progresso](examples/progress_controls.rs) mostra os três componentes.
- `base::ToggleButton` e `base::ToggleGroup` aplicam o estado pressionado do RedDB. O grupo mantém uma escolha ativa e percorre as opções habilitadas por teclado. `base::Slider` usa `SliderState` e `SliderEvent` para valores únicos ou intervalos. Forneça `start_label` para nomear a extremidade inicial de um intervalo. Veja o [exemplo dos controles de ajuste](examples/adjustment_controls.rs).
- `base::Tabs` associa cada aba a um painel da aplicação, com seleção controlada. As setas movem o foco, e Enter ou Espaço ativa a aba. `base::Accordion` expande uma ou várias seções e percorre os cabeçalhos habilitados pelo teclado. `base::Pagination` fornece navegação local, janela de páginas e rótulos personalizáveis. Veja o [exemplo de navegação](examples/navigation_controls.rs).
- `base::Popover` ancora um painel nomeado ao botão RedDB, com posicionamento que se ajusta ao espaço disponível, fechamento por Escape e restauração de foco. `base::Tooltip` mostra uma descrição complementar ao passar o ponteiro ou navegar pelo teclado. Veja o [exemplo dos overlays](examples/overlay_controls.rs).
- `base::Calendar` escolhe uma data civil, e `base::RangeCalendar` escolhe um período que pode cruzar meses. `base::DatePicker` usa o Popover do Base, exibe a data escolhida e a entrega à aplicação como `base::Date`. Configure rótulos, primeiro dia da semana e limites em `CalendarOptions`. Veja o [exemplo de datas](examples/calendar_controls.rs).
- `base::Avatar` exibe uma imagem nomeada com texto de reserva. `base::Skeleton` fornece três formas de carregamento e respeita a preferência de movimento do sistema. `base::ScrollArea` oferece uma área nomeada, com rolagem por teclado nos eixos escolhidos. Veja o [exemplo de conteúdo](examples/content_controls.rs).
- `base::Kbd` formata um atalho GPUI conforme a plataforma. `base::LoadingIndicator` expõe um status de carregamento acessível, inclusive quando só o spinner está visível. O [exemplo de conteúdo](examples/content_controls.rs) demonstra os dois componentes.
- `base::Disclosure` apresenta uma região expansível com botão acessível. `base::EmptyState` dá nome ao estado vazio e recebe texto, ícone, dica e ações da aplicação. Veja o [exemplo de resultados](examples/disclosure_controls.rs).
- `base::NumberField` edita números com limites, incremento e rótulos acessíveis. `base::Meter` apresenta uma medição com faixa, unidade e tom semântico. Veja o [exemplo de limites](examples/measurement_controls.rs).
- `base::Link` recebe a estratégia de navegação do aplicativo e já chega com texto sublinhado, foco e ativação por Enter. `base::LinkPreview` acrescenta uma prévia complementar por hover no desktop. Veja o [exemplo de links](examples/link_controls.rs).
- `base::Dialog` abre uma superfície modal com título acessível, foco contido e espaço para ações. `base::Drawer` usa o mesmo contrato em uma borda da janela. Use `gpui::open_window` para instanciar a raiz nativa com navegação por Tab. Veja o [exemplo de modais](examples/modal_controls.rs).
- `base::Navbar` reúne a Logo horizontal opcional, Links e ações na barra de desktop. Use `.logo(true)` para a Marca estática ou `.logo_link(...)` para uma rota de início. Veja o [exemplo de Navbar](examples/navbar_controls.rs).
- `base::Alert` exibe mensagens com os cinco tons semânticos do RedDB. Use `.title(...)` para acrescentar um título. O tom `Danger` usa o papel acessível de alerta. Os demais usam o de status. `base::Badge` usa a mesma paleta em três variantes, `Tinted`, `Filled` e `Outline`. Veja o [exemplo de feedback](examples/feedback_controls.rs).
- `base::Breadcrumbs` agrupa os itens intermediários em Mais quando falta espaço. Use `BreadcrumbOverflow::Wrap` para manter todos visíveis em várias linhas. `base::Steps` mostra etapas concluídas, atuais e futuras com rótulos localizáveis. As duas trilhas recebem rotas ou texto estático, e a etapa ou página atual mantém seu ID sem abrir um destino. Veja o [exemplo de trilhas](examples/trail_controls.rs).
- `base::Field` reúne o rótulo, a ajuda e o erro de um controle. Use `.text_input(&state, cx)`, `NumberField::in_field(field, &state)` ou `selection().in_field(field)` em Select e Combobox. A aplicação decide quando mostrar e remover o erro. O rótulo foca o editor, e o nome acessível do controle inclui os avisos para quem chega por Tab. A mensagem de erro também aparece como alerta. O [exemplo de filtros](examples/filter_fields.rs) mostra dois campos, validação e uma ação em uma janela redimensionável.
- `base::Fieldset` agrupa controles sob uma legenda e associa ajuda e erro ao grupo. O callback `.controls(...)` devolve os controles em ordem e recebe o estado para repassar a desabilitação e a descrição. O Fieldset aplica o espaçamento da densidade entre eles. `base::DescriptionList` empilha termos e detalhes em painéis estreitos e alinha os pares lado a lado a partir do ponto de quebra da Foundation. Veja o [exemplo de campos e detalhes](examples/field_layout.rs).
- O Kit App fornece `ApplicationWorkspace`, navegação, barra de comandos, divisores e abas. Use `frame(...).content(...)` ou `frame(...).documents(...)`.
- O Kit Data fornece `DataTable`, `TableExplorer`, `TreeView` e `JsonTree`, além da tabela de células personalizadas. O aplicativo fornece dados, estado de domínio e eventos.

A entrega do Kit Data inclui uma galeria nativa e testes de composição. A crate é compilada a partir do diretório sincronizado, onde o produtor escreve os tokens e os módulos selecionados. A política de reprodução da Brand e os avisos de fontes e ícones acompanham os arquivos.

### Movimento por região

A aparência guarda o nível escolhido com `with_motion`. Se a aplicação
sinalizar redução de movimento em `cx.reduce_motion()`, `motion()` e
`motion_spec()` usam `MotionLevel::Calm`, inclusive nas regiões filhas.
Ao reutilizar uma aparência em uma view própria, derive
`let current = appearance.for_app(cx);` em cada renderização e passe
`&current` aos helpers que recebem apenas uma aparência. Isso permite
retomar o nível escolhido quando a preferência mudar.

### Densidade por região

Enquanto ninguém declara uma densidade, Application usa `Density::Compact` e
Marketing usa `Density::Comfortable`. A troca de direção acompanha essa regra.
Para abrir em outra, chame `appearance.region(Some(Density::Comfortable))`.
Para herdar a densidade, passe a aparência do pai aos componentes. Se a região oferece uma escolha
local, guarde-a em um `Option<Density>` e derive a aparência ao renderizar.

```rust
use reddb_design_system_gpui::base::{Appearance, Density};

fn documentation_regions(
    parent: &Appearance,
    article_density: Density,
    panel_density: Option<Density>,
) -> (Appearance, Appearance) {
    let article = parent.region(Some(article_density));
    let panel = article.region(panel_density);
    (article, panel)
}
```

Na renderização, chame `documentation_regions(&appearance, article_density, panel_density)`
com a densidade atual do artigo (por exemplo, `Density::Spacious`). Passe `&article` aos componentes do artigo e `&panel` aos do
painel. Guarde a **escolha** do usuário em `panel_density`. Com `None`, o
painel acompanha mudanças posteriores na densidade do artigo. Com
`Some(Density::Tiny)` ou `Some(Density::Comfortable)`, ele mantém o valor
escolhido. A ação **Herdar do pai** volta a gravar `None`.

## Dashboard do Kit Data

Sincronize com `"framework": "gpui"` e `"kits": ["data"]`. O exemplo
[Dashboard](examples/dashboard.rs) compõe a tela inteira em Rust. Na crate sincronizada,
execute `cargo run --example dashboard`.

- `TimeSeries` desenha linhas ou áreas para séries nomeadas em eixos comuns. Passe
  os timestamps Unix em milissegundos e atribua um `SeriesRole` para manter as
  cores quando a ordem das séries mudar. Com `.interactive(true)`, as setas,
  Home e End percorrem os pontos e a legenda mostra a data e as leituras.
  A opção `.on_select(...)` já ativa essa navegação. Ao reduzir a série
  a um ponto, mantenha `.interactive(true)` e omita a ação para que a pessoa
  possa consultar o dia escolhido sem reaplicar o filtro.
- `BarChart` compara categorias com barras verticais e linha de base em zero.
  Valores negativos ficam abaixo de zero. As categorias permanecem identificadas
  mesmo quando todas as medições estão ausentes. `ChartSize` usa três, seis ou dez
  linhas da densidade. `height` sobrescreve essa altura em pixels lógicos.
- `Sparkline` desenha uma tendência compacta em linha, área ou barras. A
  largura acompanha o espaço disponível. `None` e valores não finitos
  representam amostras ausentes nos três gráficos.
- `KpiCard` recebe o valor formatado pela aplicação, um delta opcional com
  texto de comparação e uma `Sparkline`. `KpiPolarity::LowerIsBetter`
  indica, por exemplo, que uma queda na latência é uma melhora.

```rust
use reddb_design_system_gpui::data::{KpiCard, KpiPolarity, Sparkline};

let card = KpiCard::new(&appearance, "latency", "Latência p95", "54 ms")
    .delta(-8.1, "vs. período anterior")
    .polarity(KpiPolarity::LowerIsBetter)
    .sparkline(Sparkline::new(
        &appearance, "latency-trend", "Tendência de latência", [82., 74., 62., 54.],
    ));
```

Os gráficos usam o canvas nativo do GPUI e apresentam rótulos, faixas de
valores e categorias para leitores de tela. A aplicação mantém os dados e
decide como oferecer uma leitura detalhada, por exemplo com `DataTable`.

`TimeSeries` e `Sparkline` usam `ChartCurve::Smooth` por padrão nas linhas
e áreas. A curva passa pelas amostras e preserva as lacunas. Use
`.curve(ChartCurve::Linear)` para ligar os pontos com segmentos retos.

O Theme define o tamanho das fontes e a altura das linhas. A densidade altera
as alturas dos controles, os recuos e os espaçamentos. Ao trocar a densidade
de uma região, passe a mesma configuração aos gráficos e indicadores.
Os controles preservam a área mínima de interação definida pelos tokens.
O método `Appearance::with_density_typography()` está depreciado: permanece
disponível por compatibilidade, conserva a tipografia do Theme e pode ser
removido das chamadas sem outra alteração.

Por padrão, `Sparkline` usa a altura de um controle. Em Tiny, `TimeSeries`
coloca título e legenda na mesma linha quando couberem.
`TimeSeries` e `BarChart` podem usar `.fill_height()` em um painel com
altura delimitada. O gráfico ocupa o espaço disponível e usa a altura de
`size` ou `height` como mínimo para a área de plotagem. O demo permite
comparar as curvas e as quatro densidades na mesma janela.

## Barra de título com botões de janela

Uma aplicação desktop desenha a própria barra de título, porque os botões do
sistema são feios. Abra a janela com `TitlebarOptions { appears_transparent: true, .. }`
e passe `WindowControls` à `Navbar`. A barra passa a arrastar a janela e o duplo
clique maximiza ou restaura a janela. Os botões ficam colados na borda e o fechar
fica vermelho no hover. Cada botão marca a sua área (`WindowControlArea::Min`,
`Max`, `Close`) para o Windows tratar o clique como um botão de janela de verdade.

```rust
use reddb_design_system_gpui::base::{Navbar, WindowControlAction, WindowControls, perform_window_action};

Navbar::new(&appearance, "title", "Red UI")
    .logo(true)
    .window_controls(
        WindowControls::new(&appearance, "window")
            // Opcional: confirmar antes de fechar trabalho não salvo.
            .on_action(|action, window, cx| match action {
                WindowControlAction::Close if unsaved(cx) => ask_to_save(window, cx),
                action => perform_window_action(action, window),
            }),
    )
```

Sem `on_action`, cada botão age direto na janela: `minimize_window`, `zoom_window`
e `remove_window`. Sem `.maximized(..)`, o componente lê `window.is_maximized()`.

## Modo agente na janela aberta

Ative a feature Cargo `live-agent` na dependência vendorizada. Abra a janela
com `gpui::open_window` e decida onde oferecer **Ativar modo agente**. Guarde
um `Option<LiveSession>` no estado da janela, inicialmente `None`, e registre a
região inspecionável com `.id("workspace").test_support()`. Ligue o botão da
aplicação a este trecho, dentro de um callback que trata o erro de inicialização.

```rust
use reddb_design_system_gpui::automation::{LiveSession, Runner};

// self.agent: Option<LiveSession>
if self.agent.take().is_none() {
    self.agent = Some(
        Runner::new("workspace", "workspace")
            .allow_clicks(["open-query".into(), "open-connections".into()])
            .allow_live_observation(["workspace-status".into()])
            .start_live(window, &self.appearance, cx)?,
    );
}
```

Cada ativação gera um endereço TCP em `127.0.0.1` e um token temporário.
Ofereça um botão que chama `session.copy_access(cx)`, ou forneça
`session.access_json()` ao cliente autorizado. Descartar `LiveSession` derruba
a conexão ativa e libera a porta com a janela ainda aberta. Fechar a janela
também revoga o acesso.

O cliente conecta à porta indicada, envia um objeto JSON por linha e aguarda
cada resposta. Inclua o token da ativação em todas as requisições.

```jsonl
{"id":1,"token":"<token>","command":{"op":"observe"}}
{"id":2,"token":"<token>","command":{"op":"click","revision":1,"target":0}}
{"id":3,"token":"<token>","command":{"op":"close"}}
```

Use a revisão e o alvo devolvidos por `observe`. Observe novamente após cada
ação e ao reconectar. `close` encerra só a conexão do cliente. A aplicação
continua com o modo ativado até descartar a sessão. A mesma configuração
permite `hover` e `adjust_slider` quando os respectivos IDs são liberados.

A sessão publica rótulos e estados dos controles visíveis que a aplicação
autoriza por ID. Reserve essa lista para controles e rótulos que o cliente
pode acessar. `allow_live_observation` acrescenta controles somente para
leitura. Descrições, valores e detalhes do runner de testes ficam fora da
sessão ao vivo. Uma superfície modal pode suspender a automação com
`dialog_open` ou `surface_not_ready`. Observe novamente após fechar o modal.

Execute o [contador com modo agente](examples/live_agent_counter.rs) a partir
da crate sincronizada com `cargo run --features live-agent --example live_agent_counter`.

## Automação headless

Ative `agent-automation` na dependência vendorizada para receber o runner JSON Lines. O executável da aplicação interpreta `--agent`, abre uma janela de teste com dados próprios e registra o contêiner da tela com `.id("fixture").test_support()`. Depois de abrir a janela, ligue o runner ao escopo e permita os botões pelo ID.

```rust
use reddb_design_system_gpui::automation::Runner;

Runner::new("counter", "fixture")
    .allow_clicks(["increment".into()])
    .serve(window_handle, &appearance, cx);
```

O [exemplo completo do contador](examples/agent_counter.rs) é entregue também para consumidores Base. Use-o em um projeto Cargo que habilite a feature na dependência sincronizada. No Windows, use o subsistema de console no binário de teste para ter stdin e stdout.

Envie uma linha JSON por comando e aguarde a resposta antes do próximo. `observe` expõe IDs, papéis, rótulos acessíveis, estado, dimensões lógicas e as leituras de Progress, Meter e Slider. Quando presentes, as descrições acessíveis de botões, grupos, alertas e mensagens de status também são devolvidas. Cada botão, aba ou link permitido recebe um `target` válido na revisão observada. Links e abas exigem permissão explícita por ID.

```json
{"id":1,"command":{"op":"observe"}}
{"id":2,"command":{"op":"click","revision":1,"target":0}}
{"id":3,"command":{"op":"close"}}
```

O `target` e a revisão acima exemplificam o formato. Use os valores devolvidos por `observe` e observe novamente depois de cada clique. O processo possui uma janela e um escopo. Ele termina em `close`, EOF ou ao atingir o limite da sessão. Use uma fixture descartável com rótulos adequados para compartilhar com o controlador.

Para ajustar um Slider, permita seu ID com `allow_slider_adjustments` e selecione a extremidade pelo ID ou rótulo acessível. Use o `adjust_target` e a revisão retornados por `observe`. Cada comando move a extremidade em um passo e requer nova observação.

```json
{"id":4,"command":{"op":"adjust_slider","revision":3,"target":5,"direction":"increase"}}
```

As direções disponíveis são `increase` e `decrease`.

Para inspecionar um Tooltip ou LinkPreview, inclua o ID do trigger em `allow_hover` e use o `hover_target` da observação atual. `observe` também devolve a descrição acessível do botão quando ela existe.

```json
{"id":5,"command":{"op":"hover","revision":4,"target":2}}
```

### API de teste em Rust

Ative `test-support` na dependência `reddb-io-design-system-gpui` e importe `reddb_design_system_gpui::automation`. Abra uma janela de teste e registre o contêiner dos controles com `.id("fixture").test_support()`.

- `Automation::new(window, "fixture")` vincula a sessão à janela e ao contêiner.
- `observe(window, cx)` completa um frame e devolve os controles registrados no contêiner. Use o papel, rótulo e estado para selecionar um alvo.
- `act(Action::Click(control.target), window, cx)` aciona um botão ou uma aba explicitamente permitida no frame. A sessão recusa alvos antigos, controles desabilitados e observações que mudaram. Após o clique, faça uma nova observação.
- `verify(window, cx, check)` executa uma checagem Rust da aplicação ou do teste. Em fluxos assíncronos, avance o executor GPUI até que o trabalho termine antes de verificar.

Na CI, execute o workflow `kits.yml` com `gpui_only=true` para exercitar as três operações na crate entregue pelo Sync.

### Paginação e edição na DataTable

Use `.with_page_size(25)` para filtrar e ordenar a coleção local antes de paginar.
Com `.with_server_pagination(25, total)`, forneça a primeira página já ordenada.
Compare `query()` antes e depois de `handle_event` ou `set_filter`. Quando a consulta
mudar, o aplicativo traduz página (a partir de 1), tamanho, ordenação e filtros
para o endpoint. Aplique a resposta com `apply_server_page(&query, rows, total)`.
Se o total encolher e invalidar a página, consulte novamente a página ajustada.

Configure uma coluna com `DataColumn::new("Cliente").sort_field("customer_name")
.filter_field("customer_search")`. Use `.sortable(false)` ou `.filterable(false)`
para desabilitar cada operação. Para editar, habilite `.editable(true)` na coluna e
use `handle_event_with_edit` no lugar de `handle_event`. Enter ou um clique duplo
retornam a linha e a coluna na coleção fornecida. O app abre o editor e salva a
alteração usando o identificador do registro. Tanto `Table` quanto `DataTable`
aceitam `.striped(true)`. Na DataTable, use `set_selected_row` para destacar uma linha
por índice de origem durante ordenação e paginação local.

Identifique as colunas com `DataColumn::new("Cliente").key("customerName")`.
Configure as capacidades e a apresentação por essas chaves locais:

```rust
let grid = grid
    .with_sortable_fields(&["customerName", "createdAt"])
    .with_filterable_fields(&["customerName"])
    .with_column_order(&["customerName", "createdAt"])
    .with_initial_sort("createdAt", SortDirection::Descending);
```

Uma lista de capacidade vazia desabilita todos os campos daquela operação. As
colunas omitidas de `with_column_order` seguem a ordem da declaração. Os índices
de edição continuam se referindo à linha e à coluna no modelo de origem.

### Formulários, indicadores e ações de workspace

O [exemplo de operações](examples/operations_dashboard.rs) reúne os Kits Base, App
e Data em uma janela Rust. Na crate vendorizada com o Kit Data, execute
`cargo run --example operations_dashboard`.

- **Base.** Coloque cada campo completo (rótulo, controle e eventual mensagem)
  como filho de `ControlGroup`. Campos adjacentes quebram linha na ordem de
  leitura. Use `.vertical()` para empilhá-los. `DateRangePicker` aceita as mesmas
  opções de limites, datas indisponíveis e idioma do calendário. O primeiro
  clique reporta um intervalo parcial e o segundo completa o intervalo e fecha
  o popup. Para buscar por período apenas quando a escolha estiver completa,
  aguarde `range.end`.
- **Data.** `MetricStrip` distribui os filhos em células de largura uniforme
  por linha. Cada célula pode conter um `KpiCard` com suas ações. `Histogram`
  recebe amostras numéricas e usa dez intervalos por padrão. `.bins()` define
  a quantidade. Leituras ausentes ou não finitas não geram contagens.
  `BreakdownBar` recebe contribuições finitas não negativas e IDs únicos.
  `.selection()` permite selecionar pelo ID sem alterar a escala e `.format()`
  exibe unidades na legenda.
- **App.** Compartilhe uma lista de `base::MenuAction` entre `base::DropdownMenu`,
  `app::ContextMenu` e `app::CommandPalette`. Ofereça o dropdown como entrada
  de teclado para as ações de contexto. A paleta pesquisa rótulos e aliases com
  `CollectionQuery`. Registre `bind_shortcuts` uma vez no contexto de teclado
  do workspace e trate `OpenCommandPalette` no ancestral dos controles. O
  exemplo mostra Ctrl+K, Ctrl+P, Escape e a restauração do foco.

Use `data::summarize_dashboard` sobre as linhas filtradas antes da paginação. A função recebe pares de chave e leitura opcional. O relatório e seus grupos expõem `count`, `missing` e `total`. Leitura zero participa da soma. Valores ausentes ou não finitos contam como pendentes. Sem leituras válidas, o total é `None`. Escolha um tipo numérico que comporte a soma em unidades brutas.

```rust
use reddb_design_system_gpui::data::{dashboard_leader, summarize_dashboard};

let report = summarize_dashboard([("East", Some(0)), ("West", None)]);
assert_eq!(report.total, Some(0));
assert_eq!(report.group("West").unwrap().missing, 1);
let target = dashboard_leader(report.groups(), |group| group.total);
assert_eq!(target.unwrap().key, "East");
```

Use a mesma chave para a seleção da tabela, as ações do gráfico e o atalho do indicador. `dashboard_leader` conserva o primeiro empate na ordem das opções e omite o atalho quando há uma única opção. A função de pontuação pode devolver `None` para excluir um grupo.

O exemplo `worktree_table` usa `data::DashboardFilters<Query>` na view do dashboard. Os controles editam o rascunho com `edit`. A tabela, as barras e os indicadores usam `applied()` antes de ordenar e paginar as linhas. Com `refine(|query| query.focus(project))`, escolher um projeto na tabela, nos controles do gráfico ou nos indicadores preserva o período em edição. A ação **All projects** remove apenas o projeto. `apply()` confirma o rascunho e `clear()` restaura os filtros iniciais.

O exemplo `admin_operations` combina a série diária, a tabela de atividade, as barras por parque e o inventário. A opção `TimeSeries::on_select` recebe o instante em milissegundos Unix por clique ou toque. Com o gráfico em foco, as setas, Home e End percorrem os instantes. Enter e espaço confirmam. A escolha do dia afeta apenas a atividade. **Restore period** recupera o período mantendo os parques atuais. O inventário acompanha os parques e o indicador de parques registrados continua global.

### Séries sincronizadas

Execute `cargo run --example linked_series` no pacote de código-fonte do Kit Data.
A legenda filtra as requisições e os erros da mesma região. Passe o cursor
sobre uma série para ler o mesmo instante na outra. Arraste para ampliar
o intervalo nas duas séries ou clique para fixar o instante. A barra permite
remover cada seleção separadamente. **Reset all** também restaura a escala
configurada quando o grupo foi criado.

A tabela e os três indicadores acompanham a região e o intervalo. A legenda
mantém as regiões disponíveis dentro do intervalo. Os dois limites entram
no cálculo com `VizSyncState::includes_time`. A taxa divide o total de erros
pelo total de requisições. O traço indica ausência de leitura.

Passe o cursor por uma linha ou use as setas para ler os dois gráficos.
Clique, Enter ou espaço alternam a marca no instante da linha. A linha
marcada acompanha o horário mesmo depois de ordenar a tabela ou mudar o
zoom. A marca reaparece quando o instante volta para o intervalo.

Crie uma entidade `VizSyncStore` por domínio de tempo e observe as mudanças
na view que monta o painel. Passe a entidade a `VizSyncGroup::linked` e
`TimeSeries::linked` e use um identificador diferente para cada série temporal.
Os gráficos usam milissegundos Unix. O filtro de categoria fica na consulta
da aplicação e pode ser alterado com `VizSyncAction::Category`. O método
`VizSyncGroup::state` continua disponível para exibir um resumo sem ações.

### Ativação de linhas

Em uma tabela de consulta, `handle_event_with_activation` devolve o índice da linha de origem ativada por clique, Enter ou espaço. Mover o cursor, ordenar e trocar de página mantêm os filtros atuais.

Use `DataTable::on_row_hover` para receber o índice de origem e a entrada
ou saída do ponteiro. Use `set_inspected_row` para realçar a leitura de
outro componente sem alterar a seleção de `set_selected_row` ou o foco
do teclado. Reaplique ambos por identidade estável após `replace_rows`.

O [dashboard administrativo do Showcase](../../apps/showcase/src/routes/examples/admin-operations) usa a mesma amostra de operações que `cargo run --example admin_operations` no crate GPUI sincronizado com o Data Kit. No GPUI, escolha um ou mais parques para filtrar a atividade e o inventário imediatamente. Remova cada parque pelo × dentro do campo. Uma seleção vazia inclui todos os parques. O indicador de parques cadastrados continua mostrando o total da frota. Compare o histórico de criações e retiradas, o inventário atual e o total de parques cadastrados.

## Restaurar um painel da web

O Kit Data exporta `VizSyncSnapshot` e `VizSyncStore`. Para abrir um painel salvo
na web, desserialize o JSON do grupo e use
`VizSyncStore::from_snapshot(escala_inicial, snapshot)`. O painel mantém o
intervalo, a seleção, a série, o ponto de comparação e a escala. A posição
transitória do ponteiro é descartada ao abrir a nova janela. A ação de limpar
o painel volta à escala inicial definida pela aplicação.

O núcleo de visualização grava campos em camelCase e aceita também as chaves
anteriores em snake_case. Atualize leitores externos que dependem do formato
antigo antes de gravar os novos dados.

## Settings and explorers

Use app::SettingsOverview with keyed sections and app::SettingsSection for the disclosure, count and actions. Store closed keys in the owner and use SettingsOverview::toggle_sections for filtered views. Pass a persistent data::DataTable and per-column SummaryPriority values to data::SummaryTable::new. Call resize with measured content width before rendering. Use Always for identity, Medium for status and Wide for secondary details.

Compose app::SidebarDock around app::FilterPanel and the workspace. Retain the last expanded width, focus handle and selected item in the view. Use FilterPanel::with_controls to build the search field and categories under the local caption role. FilterPanel::search accepts the host's InputState. Chain active_filters before navigation to hide the criteria with their panel. Use results for the fixed count and reset. Keep query, selection and URL updates in the owner. See [network_activity](examples/network_activity.rs).

PageHeading::action_with, Form::fields and Drawer::actions_with provide standard controls even under compact parents. TableCell factories receive small controls. DataTable uses body text for records and caption for headings. Pass the same parent Appearance to Toolbar and its commands. Use ButtonVariant for emphasis.  Use CategoryFilter::interactive with empty checked values for unrestricted groups and InspectorPanel for selected details. Use ToggleOption::icon with a readable label for view choices.

## Barra expansível e preferências rápidas

Na crate sincronizada em formato source, execute `cargo run --example expandable_toolbar`. O [exemplo](examples/expandable_toolbar.rs) usa apenas o Base Kit. A prévia do arquivo fica sempre visível. Passe o mouse para revelar Executar e Limpar. Clique no gatilho para fixar a barra e use o mesmo botão ou Esc para recolher. As setas percorrem as ações disponíveis. Home e End vão às extremidades. A execução altera somente o contador local.

Use `.radius(ToolbarRadius::Pill)` para abrir o botão circular em uma cápsula ou `.radius(ToolbarRadius::Square)` para manter todos os cantos retos. O padrão `ToolbarRadius::Theme` usa o raio do tema. Só as extremidades externas dos controles visíveis são arredondadas, inclusive ao inverter a direção ou manter ações visíveis.

Use `ExpandableToolbar::new` com IDs estáveis e comandos `ToolbarAction`. Configure `visible_actions`, `group`, `tooltip`, `pressed` e `disabled`. O gatilho e o botão de fechar aceitam ícones e rótulos próprios. Para controlar a fixação pela aplicação, combine `pinned` e `on_pinned_change`. Em `ToolbarMode::Overlay`, a barra cobre o conteúdo ao lado. Em `ToolbarMode::Push`, reserve espaço para o vizinho encolher. Ancore a barra na borda correspondente e dimensione a área para a maior densidade. A direção automática do GPUI considera a janela. Em painéis estreitos, escolha explicitamente `ToolbarDirection::Left` ou `Right`.

As preferências usam `Navbar::actions` e `Popover::trigger_icon` alinhado ao fim. Sistema acompanha a aparência da janela, Claro e Escuro forçam o esquema. `ToggleGroup::columns(2)` acomoda as quatro densidades. A seleção atualiza a região e mantém o painel aberto.

### Composição de telas operacionais

| Necessidade | API em Rust | Verificação |
| --- | --- | --- |
| Menu recolhível e redimensionável | `SidebarRail`, `SidebarDock`, `FilterPanel` e `CategoryFilter::interactive` | Mantenha a largura ao recolher e use o rodapé para limpar filtros. |
| Filtros e tabelas | `DataTable::set_facet_filter`, `clear_facets` e `SummaryTable` | Uma lista vazia inclui todos. As linhas simples medem 28 px em Tiny, 32 em Compact, 40 em Comfortable e 48 em Spacious. |
| Gráficos e inspetor | `DashboardFilters`, `VizSyncStore` e `InspectorPanel` | Compartilhe a janela de tempo e a seleção. Veja [séries vinculadas](examples/linked_series.rs). |
| Configurações e formulários | `SettingsOverview`, `SettingsSection`, `FormEditMode`, `InlineEdit` e `ToggleOption::icon` | Mantenha os valores salvos até Editar e agrupe as ações por seção. |

O exemplo de barra usa uma aplicação local. Os componentes de painel e dados acima exigem os Kits App e Data na sincronização.

`SidebarLayout` monta a moldura da aplicação: `header` no topo, `rail`, o menu em `sidebar`, uma coluna com a linha de título (`page_title` e `tools`), o conteúdo e o `bottom_panel`, e o `secondary_panel` na borda oposta ao trilho. A linha de título fica na mesma linha do primeiro bloco do trilho. Com `header`, o título e as ferramentas entram na linha do header. Os dois painéis aparecem com `secondary_panel_open(true)` e `bottom_panel_open(true)`; o estado é da aplicação. Os rótulos acessíveis vêm de `sidebar_label`, `secondary_panel_label` e `bottom_panel_label`.

## Device filtering and monitoring

With the Application and Data kits in a development delivery, run `cargo run --example network_activity`. Use `cargo test --features test-support --example network_activity` to exercise real GPUI controls in a headless window. The production code bundle excludes examples.

Use `SidebarNavigation::section`, `FilterPanel::navigation` with `FilterPlacement::Below` or `Replace`, and `CategoryFilter::grouped(true)`. The owner controls visibility and selected values. Start `FilterPlacement::Below` open, so the filters of a table sit right under the links of its area, and name them with `filter_label`. `SidebarRail` shows icons alone with the name in a tooltip. Add `.show_labels(true)` to draw the names, pass a mark and the foot of the rail to `render_between`: notices, settings and the account are `SidebarRailItem`s too, drawn as the same tile below a divider, with `SidebarRailItem::initials` for a person. Let `SidebarRail::choose` fold the menu of the open area. For a bar at the foot of the menu, pass `FilterPanel::commands` (hide, show and clear) plus your own `ToolbarItem::icon`s to `FilterPanel::tools`, use `header_tools` beside the title, and `links` instead of `navigation` to leave the toggle out of the title. Call `DataTable::set_facet_filter` with an empty vector to remove one restriction. Keep the selected row in the visible result before composing `InspectorPanel`.

`ListingSchema::read_query` and `write_query` operate on the query portion of a URL. Keep the path and fragment in the host. `Listing` uses the same JSON fields as the web codec. Normalize a deserialized listing against the schema before applying it.

The monitor header keeps a single row and pins the title. Use `MonitorOptions::title_icon`, `count_icon` and `TimeSeriesDataset::icon` with bundled `IconName` values. `LegendOverflow::Scroll` lets the legend scroll. `LegendOverflow::Truncate` shortens individual entries. Hover a measurement for its full label and inspect all values through the shared cursor.

Configure `TimeSeries::monitor(MonitorOptions { ..Default::default() })` with `MonitorView::Sparkline`, `Inspector` or `Activity`. Provide counts as a map keyed by epoch milliseconds. `CountPlacement` supports Overlay, Separate, Only and Off. Each `TimeSeriesDataset` accepts `shape(ChartCurve::Step)`, Linear or Smooth, and `dashed(true)`. Give each device its own stable chart id. Use `show_pause`, `show_time` and `show_age` as needed. With an explicit replay clock, advance `now` even while the view is paused. Otherwise the native clock refreshes elapsed seconds.

## Texto de documentação

O `Prose` organiza os blocos. Monte uma frase com `Highlight::paragraph`,
`highlight` e `plain` para que o texto quebre naturalmente. `variant` e `tone`
valem para o último trecho destacado. Cada bloco interativo precisa de um
identificador estável e único.

```rust
use reddb_design_system_gpui::{
    base::{Appearance, Blockquote, Callout, Highlight, HighlightVariant, Prose, Tone},
    gpui::{IntoElement, ParentElement as _},
};

fn guide(a: &Appearance) -> impl IntoElement {
    Prose::new(a)
        .child(Highlight::paragraph(a, "Antes de continuar, ")
            .highlight("confirme a região").plain("."))
        .child(Highlight::paragraph(a, "A busca encontrou ")
            .highlight("São Paulo").variant(HighlightVariant::Mark).plain(" duas vezes."))
        .child(Callout::new(a, "park", "Procure red-sa-east-oci-01 em red-sa-east.")
            .tone(Tone::Success).title("Confira o parque"))
        .child(Blockquote::new(a, "review", "Restauramos a cópia em um ambiente isolado.")
            .tone(Tone::Info).attribution("Equipe de plataforma · Exemplo"))
        .child(Callout::new(a, "why", "O original continua disponível durante a comparação.")
            .collapsible(true).filled(false).title("Por que usar outra cópia?"))
        .child(Highlight::paragraph(a, "Excluir a cópia ")
            .highlight("apaga os dados dela").variant(HighlightVariant::Strong)
            .tone(Tone::Danger).plain("."))
}
```

Atribua a fonte com `.attribution(...)` e a URL com `.cite(...)`. Use
`.title(...)` para traduzir a nota. Os tons `Neutral`, `Success`, `Info`,
`Warning` e `Danger` correspondem a nota, dica, informação importante, aviso
e cuidado. Você pode desligar o ícone, a barra ou o fundo individualmente
com `.icon(false)`, `.rule(false)` ou `.filled(false)`. Deixe avisos essenciais
visíveis. Para detalhes opcionais, `.collapsible(true)` mantém o estado local.
Para controlá-lo na aplicação, combine `.open(...)` e `.on_open_change(...)`.
