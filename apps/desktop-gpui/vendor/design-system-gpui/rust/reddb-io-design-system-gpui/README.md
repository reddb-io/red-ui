# Design System para Rust com GPUI

A crate privada `reddb-io-design-system-gpui` é entregue por `ds-sync` a partir de um pin CalVer de `reddb-io/design-system`. No código Rust, importe `reddb_design_system_gpui`, seguindo a distinção entre nome do pacote e nome da biblioteca usada pelos crates do RedDB.

A entrega contém a projeção nativa do Theme Application, os dois Color Schemes, todas as densidades e os arquivos da Brand do mesmo pin. O código da Product Application escolhe o tema inicial e a densidade de cada região. Os componentes usam GPUI Kit 0.11.0, Rust 1.100 ou posterior e, no Windows, MSVC com Desktop C++ Build Tools, Windows SDK e CMake.

## Consumir

Use `"framework": "gpui"` no manifesto e declare `base`, `app` ou `data`. A opção `["data"]` recebe os três Kits por herança. Depois do Sync, adicione ao `Cargo.toml` a dependência por caminho que a CLI imprime.

```toml
[dependencies]
reddb-io-design-system-gpui = { path = "vendor/design-system/rust/reddb-io-design-system-gpui" }
```

Execute `reddb_design_system_gpui::run` para carregar o tema, as fontes, as marcas e os recursos do GPUI Kit antes de abrir a primeira janela.

Para uma aplicação Cargo nova, use o [exemplo Base](examples/quickstart.rs) como `src/main.rs` e execute `cargo run` na raiz da aplicação. Assim, o `Cargo.lock` e os artefatos de compilação ficam na aplicação, e o diretório vendorizado continua pronto para o próximo Sync.

O exemplo abre uma janela e liga um botão a um diálogo usando a API visual do RedDB. A aplicação fornece conteúdo, estado e eventos. A crate aplica a aparência aos seus componentes.

Clone `Appearance` entre janelas. Use `set_scheme` para trocar de esquema e `region(Some(density))` para definir a densidade de um trecho. `appearance.source()` retorna a revisão e a Brand em uso.

Para usar uma configuração própria de aplicação GPUI, chame `Appearance::initialize` no callback de inicialização antes de abrir janelas.

- O Kit Base fornece controles, tipografia e papéis semânticos. Componentes locais recebem `&Appearance`.
- `base::Checkbox`, `base::Switch` e `base::RadioGroup` recebem a aparência, o estado atual e as ações da aplicação. A crate aplica os tokens, o foco e os estados visuais. O [exemplo Base de preferências](examples/choice_controls.rs) mostra o uso com um checkbox misto, um switch e opções de rádio com descrição e desabilitação.
- `base::Select` e `base::Combobox` oferecem escolha única com opções desabilitáveis. O Combobox filtra opções em uma busca no menu. Mantenha o controle no estado da view e use `selection()` para ler ou atualizar o valor e receber confirmações. O [exemplo de seleção](examples/selection_controls.rs) consome os dois componentes.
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
- `base::Fieldset` agrupa controles sob uma legenda e associa ajuda e erro ao grupo. O callback `.controls(...)` devolve os controles em ordem e recebe o estado para repassar a desabilitação e a descrição. O Fieldset aplica o espaçamento da densidade entre eles. `base::DescriptionList` empilha termos e detalhes em painéis estreitos e alinha os pares lado a lado a partir do ponto de quebra da Foundation. Veja o [exemplo de campos e detalhes](examples/field_layout.rs).
- O Kit App fornece `ApplicationWorkspace`, navegação, barra de comandos, divisores e abas. Use `frame(...).content(...)` ou `frame(...).documents(...)`.
- O Kit Data fornece `DataTable`, `TableExplorer`, `TreeView` e `JsonTree`, além da tabela de células personalizadas. O aplicativo fornece dados, estado de domínio e eventos.

A entrega do Kit Data inclui uma galeria nativa e testes de composição. A crate é compilada a partir do diretório sincronizado, onde o produtor escreve os tokens e os módulos selecionados. A política de reprodução da Brand e os avisos de fontes e ícones acompanham os arquivos.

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
