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
- O Kit App fornece `ApplicationWorkspace`, navegação, barra de comandos, divisores e abas. Use `frame(...).content(...)` ou `frame(...).documents(...)`.
- O Kit Data fornece `DataTable`, `TableExplorer`, `TreeView` e `JsonTree`, além da tabela de células personalizadas. O aplicativo fornece dados, estado de domínio e eventos.

A entrega do Kit Data inclui uma galeria nativa e testes de composição. A crate é compilada a partir do diretório sincronizado, onde o produtor escreve os tokens e os módulos selecionados. A política de reprodução da Brand e os avisos de fontes e ícones acompanham os arquivos.

## Automação headless

Ative `agent-automation` na dependência vendorizada para receber o runner JSON Lines. O executável da aplicação interpreta `--agent`, abre uma janela de teste com dados próprios e registra o contêiner da tela com `.id("fixture").test_support()`. Depois de abrir a janela, ligue o runner ao escopo e permita os botões pelo ID.

```rust
use reddb_design_system_gpui::automation::Runner;

Runner::new("counter", "fixture")
    .allow_clicks(["increment".into()])
    .serve(window_handle, &appearance, cx);
```

O [exemplo completo do contador](examples/agent_counter.rs) é entregue também para consumidores Base. Use-o em um projeto Cargo que habilite a feature na dependência sincronizada. No Windows, use o subsistema de console no binário de teste para ter stdin e stdout.

Envie uma linha JSON por comando e aguarde a resposta antes do próximo. `observe` expõe IDs, papéis, rótulos acessíveis, estado, dimensões lógicas e o valor dos indicadores de progresso. Cada botão permitido recebe um `target` válido na revisão observada.

```json
{"id":1,"command":{"op":"observe"}}
{"id":2,"command":{"op":"click","revision":1,"target":0}}
{"id":3,"command":{"op":"close"}}
```

O `target` e a revisão acima exemplificam o formato. Use os valores devolvidos por `observe` e observe novamente depois de cada clique. O processo possui uma janela e um escopo. Ele termina em `close`, EOF ou ao atingir o limite da sessão. Use uma fixture descartável com rótulos adequados para compartilhar com o controlador.

### API de teste em Rust

Ative `test-support` na dependência `reddb-io-design-system-gpui` e importe `reddb_design_system_gpui::automation`. Abra uma janela de teste e registre o contêiner dos controles com `.id("fixture").test_support()`.

- `Automation::new(window, "fixture")` vincula a sessão à janela e ao contêiner.
- `observe(window, cx)` completa um frame e devolve os controles registrados no contêiner. Use o papel, rótulo e estado para selecionar um alvo.
- `act(Action::Click(control.target), window, cx)` aciona um botão observável no frame. A sessão recusa alvos antigos, botões desabilitados e observações que mudaram. Após o clique, faça uma nova observação.
- `verify(window, cx, check)` executa uma checagem Rust da aplicação ou do teste. Em fluxos assíncronos, avance o executor GPUI até que o trabalho termine antes de verificar.

Na CI, execute o workflow `kits.yml` com `gpui_only=true` para exercitar as três operações na crate entregue pelo Sync.
