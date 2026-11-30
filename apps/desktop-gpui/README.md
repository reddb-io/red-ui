# Red UI GPUI Pilot

O piloto para Windows x64 usa a crate oficial `reddb-io-design-system-gpui` **v2026.11.33**. A PWA é compilada do mesmo checkout. A [matriz de paridade](PARIDADE.md) descreve os fluxos verificados.

A entrega GPUI inclui `Select` e `Combobox` com navegação por teclado, controles de escolha e progresso e o runner opcional `agent-automation`. Os exemplos e as instruções acompanham a crate. [Documentação da entrega GPUI vendorizada](vendor/design-system-gpui/rust/reddb-io-design-system-gpui/README.md)

## Instalar e testar lado a lado

Baixe o artefato `red-ui-gpui-pilot-windows-x64` na execução da CI. Confira `SHA256SUMS.txt` e abra `red-ui-gpui-pilot-windows-x64-setup.exe`. O instalador do piloto ainda é sem assinatura. Ele instala no usuário atual com o nome **Red UI GPUI Pilot** e registra `red-ui-gpui-pilot://`. Para atualizar, rode o próximo instalador. Para remover, use **Aplicativos instalados** no Windows.

Em **Conexões**, crie um perfil que aponte para a mesma instância usada na PWA e no Tauri. O endereço RedWire atende à conexão e às consultas. O endereço HTTP ou HTTPS atende à administração e aos resultados progressivos. Os perfis do piloto ficam em `%LOCALAPPDATA%\RedDB\Red UI GPUI Pilot`.

Compare instalação e atualização, reconexão, edição com revisão e os exploradores com a mesma base. Registre versão do servidor, tempos de abertura e consulta e os passos para reproduzir divergências.

## Compilar e verificar

Use Windows x64 com PowerShell 7, Rust `1.100.0`, MSVC com C++ Desktop, Windows SDK, CMake, Node 22, pnpm conforme `packageManager`, OpenSSL e Edge. O script prepara a versão do SDK e do servidor a partir de `v1.43.10`, aplica os patches do piloto e confere a árvore resultante. Ele baixa `protoc` `36.2` e NSIS `3.13` e verifica o SHA-256 antes de extrair cada ferramenta no cache de build.

```powershell
pnpm install --frozen-lockfile
.\apps\desktop-gpui\scripts\build-pilot.ps1 -Verify
```

A verificação precisa de um usuário sem uma instalação ativa do piloto. Ela instala o pacote, atualiza, abre uma coleção pelo protocolo do Windows e desinstala ao final. A comparação executa a PWA do checkout e o executável que foi incluído no instalador. Ela cobre autenticação, administração, exploradores, edições concorrentes e uma conexão `red+unix` por `AF_UNIX`. O relatório registra o SHA-256 do servidor, do desktop e do instalador.

- Instalador, checksums e relatório em `apps/desktop-gpui/dist/`.
- Evidências da matriz em `apps/desktop-gpui/evidence/local-server/`.

Na CI, execute `ci.yml` com `gpui_pilot=true`. O job entrega os artefatos depois que a verificação passa.
