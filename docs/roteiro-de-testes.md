# Roteiro de testes — Zela

Navegador usado: Google Chrome (desktop e emulação de celular nas Ferramentas do Desenvolvedor). Servidor: `python3 -m http.server 8000`.
Salve capturas de tela em `docs/evidencias/` (use dados fictícios). Marque o resultado observado e a correção adotada quando houver divergência.

| # | Procedimento | Resultado esperado | Observado | Evidência |
|---|--------------|--------------------|-----------|-----------|
| 1 | Abrir `http://localhost:8000` | Tela Início com resumo e mensagem "Categorias e bairros carregados" | ✅ | `01-inicio.png` |
| 2 | Clicar em cada item do menu | Só a tela atual aparece; URL muda (`#/registrar`…); item ativo com `aria-current` | ✅ | `02-navegacao.png` |
| 3 | Digitar `#/xyz` na URL | Redireciona para `#/inicio` | ✅ | — |
| 4 | Registrar: enviar formulário vazio | Erros em cada campo obrigatório, foco no primeiro; mensagem de erro | ✅ | `03-validacao.png` |
| 5 | Título com 2 letras e espaços | "Título precisa ter ao menos 5 caracteres"; dados digitados preservados | ✅ | — |
| 6 | Preencher tudo corretamente e enviar | Mensagem de sucesso, vai para Ocorrências, cartão aparece | ✅ | `04-cadastro.png`, `05-listagem.png` |
| 7 | DevTools › Application › Local Storage | Chave `zela:ocorrencias:v1` com o registro | ✅ | `06-localstorage.png` |
| 8 | Recarregar a página (F5) | Registro permanece | ✅ | — |
| 9 | Alterar situação no cartão | Situação muda, mensagem de sucesso, painel do Início atualiza | ✅ | — |
| 10 | Filtrar por situação e categoria | Lista mostra só os correspondentes; sem resultado mostra aviso | ✅ | — |
| 11 | Editar uma ocorrência | Formulário preenchido, botão "Salvar alterações"; lista atualiza | ✅ | — |
| 12 | Excluir e cancelar o `confirm` | Nada é excluído | ✅ | — |
| 13 | Excluir e confirmar | Ocorrência removida | ✅ | — |
| 14 | "Usar minha localização" e permitir | Latitude/longitude preenchidas | _testar no navegador_ | `07-geolocalizacao.png` |
| 15 | "Usar minha localização" e negar | Mensagem de erro; campos manuais continuam utilizáveis | _testar_ | `08-geo-negada.png` |
| 16 | Escolher imagem (aviso de não fotografar pessoas visível) | Prévia reduzida; foto aparece no cartão após salvar | _testar_ | `09-foto.png` |
| 17 | Compartilhar um cartão | Menu de compartilhamento (celular) ou texto copiado (desktop) | _testar_ | — |
| 18 | Console: `localStorage.setItem('zela:ocorrencias:v1','{x')` e recarregar | App abre vazio com aviso, sem quebrar | ✅ | — |
| 19 | DevTools › Application › Service Workers / Cache Storage | SW ativo; cache `zela-cache-v1` com os arquivos | ✅ | `10-service-worker.png`, `11-cache-storage.png` |
| 20 | Network › Offline, recarregar | App abre; banner amarelo e indicador "Offline"; dados visíveis | ✅ | `12-offline.png` |
| 21 | Voltar online | Banner some, indicador "Online" | ✅ | `13-online.png` |
| 22 | Parar o servidor e reabrir a página (após 1º carregamento) | App abre a partir do cache | ✅ | — |
| 23 | Alterar `VERSAO` no service-worker.js e recarregar duas vezes | Cache antigo removido, novo criado | _testar_ | — |
| 24 | DevTools › modo dispositivo (360px e 1280px) | Menu inferior no celular, superior no desktop; sem rolagem horizontal | _testar_ | `14-responsivo.png` |
| 25 | Navegar só com teclado (Tab) | Skip link aparece; foco sempre visível | _testar_ | — |
| 26 | Falha do fetch: renomear `data/dados.json` temporariamente | Mensagem de falha com botão "Tentar novamente"; formulário desabilitado | _testar_ | `15-falha-fetch.png` |

Itens marcados ✅ foram verificados automaticamente em Chrome headless durante o desenvolvimento; os demais (_testar_) dependem de permissão/dispositivo e devem ser executados pelo grupo.
