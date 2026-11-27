# Zela — Zeladoria Cidadã

PWA (HTML, CSS e JavaScript puros, sem dependências nem build) para registrar e acompanhar problemas urbanos em Ji-Paraná/RO, funcionando offline.

> ⚠️ **Projeto de finalidade exclusivamente acadêmica.** Usa dados fictícios, não envia nada a prefeituras ou órgãos públicos e não substitui os canais oficiais.

Disciplina: Introdução ao Desenvolvimento para Dispositivos Móveis — Professor: Romário Vitorino Ferreira — Trabalho N2.

## Integrantes

| Nome | Conta GitHub | Responsabilidades |
|------|--------------|-------------------|
| Alan Gerath da Silva Scheffler | [@GerathScheffler](https://github.com/GerathScheffler) | Todas: navegação e estado, formulário e validação, armazenamento, recursos do dispositivo, Service Worker, README e testes |

## Problema

Moradores e associações de bairro não têm um canal simples, que funcione mesmo sem internet, para registrar e acompanhar problemas urbanos como buracos, lixo, iluminação e alagamentos. Público: moradores e associações de bairro.

## Objetivo

Oferecer um aplicativo web móvel em que o usuário registre ocorrências (com foto e localização opcionais), acompanhe sua situação e as compartilhe, com dados salvos no próprio aparelho e uso offline.

## Funcionalidades

- 4 telas com roteamento por hash: **Início**, **Registrar**, **Ocorrências** e **Sobre** (só a tela atual fica visível; menu sincronizado com `aria-current`).
- Formulário com categoria, título, descrição, bairro fictício, gravidade, foto e localização (opcionais): rótulos, campos obrigatórios, `trim`, mensagens de erro/sucesso e preservação dos dados em caso de falha.
- CRUD no `localStorage`: cadastrar, listar, **filtrar** por situação/categoria, **alterar situação** (Aberta / Em andamento / Resolvida), **editar** e **excluir** (com confirmação).
- Carregamento de categorias, gravidades e bairros de `data/dados.json` via `fetch`, com estados de carregamento, sucesso e falha (com "Tentar novamente").
- Recursos do dispositivo: **Geolocalização** (com preenchimento manual se negada ou indisponível), **seleção/captura de imagem** (`input file capture`, miniatura redimensionada em `canvas`, aviso para não fotografar pessoas), **Web Share** com alternativa de **área de transferência**, e **indicador online/offline** com banner.
- PWA: `manifest.json`, ícone SVG próprio, Service Worker com Cache API e versão de cache (caches antigos são apagados).
- Responsivo (mobile-first), acessível (skip link, foco visível, contraste, `aria-live`, rótulos) e com tema visual próprio.

## Tecnologias

HTML5, CSS3, JavaScript (módulos ES), Fetch API, Web Storage (`localStorage`), Geolocation API, Canvas API, Web Share API, Clipboard API, Service Worker e Cache API. Nenhuma biblioteca externa, fonte web ou imagem de terceiros; o ícone foi criado pelo autor.

## Estrutura

```
zela-app/
├── index.html
├── manifest.json
├── service-worker.js
├── assets/imagens/icone.svg
├── css/style.css
├── data/dados.json          # categorias, gravidades, situações, bairros fictícios, exemplos
├── js/
│   ├── app.js               # inicialização e integração dos módulos
│   ├── navegacao.js         # roteamento por hash
│   ├── estado.js            # estado global e observadores
│   ├── armazenamento.js     # localStorage (CRUD com try/catch)
│   ├── interface.js         # renderização e manipulação do DOM
│   ├── validacao.js         # validação e normalização do formulário
│   └── dispositivo.js       # geolocalização, imagem, compartilhamento
├── docs/
│   ├── roteiro-de-testes.md
│   └── evidencias/          # capturas de tela dos testes
└── README.md
```

`dispositivo.js` foi acrescentado à estrutura de exemplo para isolar os recursos do navegador.

## Como executar

Requer um servidor local (Service Worker e `fetch` não funcionam via `file://`).

1. Obtenha o projeto: `git clone https://github.com/GerathScheffler/zela-app` e entre na pasta `zela-app`.
2. Inicie um servidor, por exemplo: `python3 -m http.server 8000` (ou use a extensão Live Server do VS Code).
3. Abra `http://localhost:8000` no Google Chrome **com internet** (primeiro carregamento online, quando o Service Worker guarda os arquivos em cache).
4. Para testar offline: DevTools › Network › *Offline* (ou pare o servidor) e recarregue; o app deve abrir e exibir o banner de offline.
5. Na tela Ocorrências, o botão "Carregar exemplos fictícios" cria dados de demonstração.

Geolocalização e compartilhamento exigem contexto seguro (`localhost` ou HTTPS). Navegador utilizado nos testes: Google Chrome.

## Roteiro de testes

Veja [`docs/roteiro-de-testes.md`](docs/roteiro-de-testes.md). As capturas ficam em `docs/evidencias/`.

## Limitações

- Dados ficam apenas no navegador/aparelho: não há sincronização, contas nem envio a órgãos públicos.
- Fotos são armazenadas como miniaturas no `localStorage` (limite de ~5 MB); com muitas fotos o armazenamento pode encher (o app avisa).
- Atualizações de arquivos só aparecem após alterar `VERSAO` no Service Worker e recarregar duas vezes.
- Compartilhamento por Web Share depende do navegador; no desktop o texto é copiado.
- Bairros e exemplos são fictícios; localização é opcional e apenas informativa.

## Cuidados éticos e legais

**Segurança (resumo):**
- Nenhum `innerHTML`: todo texto é inserido com `textContent`/`setAttribute`, evitando XSS.
- Política de segurança de conteúdo (CSP) no `index.html`: só recursos do próprio domínio, sem scripts ou estilos inline, sem objetos embutidos.
- Validação com listas permitidas (categoria, bairro, gravidade), limites de tamanho e intervalo de coordenadas; dados do `localStorage` são revalidados ao carregar (foto só aceita `data:image/jpeg|png|webp`).
- Service Worker restrito a requisições GET da mesma origem; sem chamadas a servidores externos e sem credenciais.
- Localização e foto só são usadas após ação do usuário e ficam apenas no aparelho.
- Limitação: sendo um app 100% no navegador, os dados do `localStorage` podem ser lidos por quem usa o mesmo aparelho/perfil.

- Finalidade exclusivamente acadêmica, informada no aplicativo.
- Dados fictícios; o app orienta a não informar nomes, documentos, telefones ou endereços residenciais.
- Aviso para não fotografar pessoas, rostos, placas ou residências; foto e localização são opcionais e acionadas só pelo usuário.
- Nenhum dado é enviado a servidores; não há credenciais, tokens ou dados pessoais no repositório.
- Sem recursos de terceiros: código e ícone SVG próprios.

## Links

- Relatório (PDF): [docs/relatorio-tecnico.pdf](docs/relatorio-tecnico.pdf)
- Vídeo: [LINK-DO-VIDEO]
- Aplicação publicada (GitHub Pages): https://gerathscheffler.github.io/zela-app/
- Repositório: https://github.com/GerathScheffler/zela-app

## Referências

- MDN Web Docs: [Fetch API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API), [Web Storage](https://developer.mozilla.org/pt-BR/docs/Web/API/Web_Storage_API), [Geolocation API](https://developer.mozilla.org/pt-BR/docs/Web/API/Geolocation_API), [Service Worker API](https://developer.mozilla.org/pt-BR/docs/Web/API/Service_Worker_API), [Cache](https://developer.mozilla.org/pt-BR/docs/Web/API/Cache), [Canvas API](https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API), [Web Share API](https://developer.mozilla.org/pt-BR/docs/Web/API/Web_Share_API), [Clipboard API](https://developer.mozilla.org/pt-BR/docs/Web/API/Clipboard_API), [Web App Manifest](https://developer.mozilla.org/pt-BR/docs/Web/Manifest).
- OLIVEIRA, C. L. V.; ZANETTI, H. A. P. *JavaScript descomplicado*. São Paulo: Érica, 2020.
- GitHub Docs: https://docs.github.com/pt
