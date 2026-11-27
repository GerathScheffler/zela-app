/* Ponto de entrada: integra estado, armazenamento, validação, navegação, interface e dispositivo. */
import { obterEstado, atualizarEstado, observar } from './estado.js';
import * as store from './armazenamento.js';
import { validarOcorrencia } from './validacao.js';
import { iniciarNavegacao, irPara } from './navegacao.js';
import * as ui from './interface.js';
import { obterLocalizacao, gerarMiniatura, compartilhar } from './dispositivo.js';

const $ = (id) => document.getElementById(id);

/* ---------- Carregamento de dados (fetch) ---------- */
async function carregarDados() {
  atualizarEstado({ carregamento: 'carregando', erroCarregamento: '' });
  try {
    const resp = await fetch('data/dados.json', { cache: 'no-cache' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const dados = await resp.json();
    if (!Array.isArray(dados.categorias) || !Array.isArray(dados.bairros) || !Array.isArray(dados.gravidades) || !Array.isArray(dados.status)) {
      throw new Error('Estrutura inválida');
    }
    atualizarEstado({ dados, carregamento: 'sucesso' });
    ui.preencherOpcoes(dados);
    ui.desabilitarFormulario(false);
  } catch (e) {
    atualizarEstado({ carregamento: 'falha', erroCarregamento: 'Não foi possível carregar categorias e bairros. Verifique a conexão e o servidor.' });
    ui.desabilitarFormulario(true);
  }
}

/* ---------- Renderização reativa ---------- */
function renderizar(estado) {
  ui.renderStatusDados(estado, carregarDados);
  if (!estado.dados) return;
  ui.renderInicio(estado);
  ui.renderLista(estado);
}

/* ---------- Formulário ---------- */
function resetarEdicao() {
  atualizarEstado({ editandoId: null, foto: null });
  ui.modoEdicao(false);
  ui.limparFormulario();
  ui.mostrarPreviaFoto(null);
}

function aoEnviar(ev) {
  ev.preventDefault();
  const estado = obterEstado();
  ui.mostrarMensagem('msg-form', 'info', '');
  if (!estado.dados) {
    ui.mostrarMensagem('msg-form', 'erro', 'Os dados de apoio ainda não foram carregados.');
    return;
  }
  const { valores, erros, valido } = validarOcorrencia(ui.lerFormulario(), estado.dados);
  if (!valido) {
    ui.mostrarErros(erros);
    ui.mostrarMensagem('msg-form', 'erro', `Corrija ${Object.keys(erros).length} campo(s) destacado(s) e tente novamente.`);
    ui.anunciar('O formulário contém erros.');
    return;
  }
  ui.limparErros();
  if (estado.foto) valores.foto = estado.foto;
  else valores.foto = null;
  if (valores.latitude === undefined) { valores.latitude = null; valores.longitude = null; }

  const editando = estado.editandoId;
  const resultado = editando
    ? store.atualizar(estado.ocorrencias, editando, valores)
    : store.criar(estado.ocorrencias, valores);

  if (!resultado.ok) {
    // Falha recuperável: os dados digitados permanecem no formulário.
    ui.mostrarMensagem('msg-form', 'erro', resultado.erro + ' Seus dados foram mantidos no formulário.');
    return;
  }
  atualizarEstado({ ocorrencias: resultado.lista });
  resetarEdicao();
  ui.mostrarMensagem('msg-lista', 'sucesso', editando ? 'Ocorrência atualizada com sucesso.' : 'Ocorrência registrada com sucesso!');
  ui.anunciar(editando ? 'Ocorrência atualizada.' : 'Ocorrência registrada.');
  irPara('ocorrencias');
}

/* ---------- Ações na lista ---------- */
function textoCompartilhar(r) {
  const cat = obterEstado().dados.categorias.find((c) => c.id === r.categoria);
  const linhas = [`Zela (projeto acadêmico) — ${cat ? cat.nome : r.categoria}`, r.titulo, `Bairro: ${r.bairro}`];
  if (r.referencia) linhas.push('Referência: ' + r.referencia);
  if (typeof r.latitude === 'number') linhas.push(`Local: https://www.openstreetmap.org/?mlat=${r.latitude}&mlon=${r.longitude}#map=18/${r.latitude}/${r.longitude}`);
  return linhas.join('\n');
}

async function aoClicarLista(ev) {
  const b = ev.target.closest('button[data-acao]');
  if (!b) return;
  const estado = obterEstado();
  const r = estado.ocorrencias.find((x) => x.id === b.dataset.id);
  if (!r) return;
  ui.mostrarMensagem('msg-lista', 'info', '');

  if (b.dataset.acao === 'excluir') {
    if (!confirm(`Excluir a ocorrência "${r.titulo}"? Esta ação não pode ser desfeita.`)) return;
    const res = store.remover(estado.ocorrencias, r.id);
    if (!res.ok) { ui.mostrarMensagem('msg-lista', 'erro', res.erro); return; }
    atualizarEstado({ ocorrencias: res.lista });
    ui.mostrarMensagem('msg-lista', 'sucesso', 'Ocorrência excluída.');
    ui.anunciar('Ocorrência excluída.');
  } else if (b.dataset.acao === 'editar') {
    atualizarEstado({ editandoId: r.id, foto: r.foto || null });
    ui.limparFormulario();
    ui.preencherFormulario(r);
    ui.mostrarPreviaFoto(r.foto);
    ui.modoEdicao(true);
    irPara('registrar');
  } else if (b.dataset.acao === 'compartilhar') {
    const res = await compartilhar('Ocorrência no Zela', textoCompartilhar(r));
    const msgs = {
      compartilhado: ['sucesso', 'Ocorrência compartilhada.'],
      copiado: ['sucesso', 'Compartilhamento indisponível: o texto foi copiado para a área de transferência.'],
      falha: ['erro', 'Não foi possível compartilhar nem copiar neste navegador.']
    };
    if (msgs[res]) { ui.mostrarMensagem('msg-lista', ...msgs[res]); ui.anunciar(msgs[res][1]); }
  }
}

function aoMudarLista(ev) {
  const s = ev.target.closest('select[data-acao="status"]');
  if (!s) return;
  const estado = obterEstado();
  const res = store.atualizar(estado.ocorrencias, s.dataset.id, { status: s.value });
  if (!res.ok) { ui.mostrarMensagem('msg-lista', 'erro', res.erro); renderizar(estado); return; }
  atualizarEstado({ ocorrencias: res.lista });
  const nome = estado.dados.status.find((x) => x.id === s.value).nome;
  ui.mostrarMensagem('msg-lista', 'sucesso', `Situação alterada para "${nome}".`);
  ui.anunciar(`Situação alterada para ${nome}.`);
}

function carregarExemplos() {
  const estado = obterEstado();
  let lista = estado.ocorrencias;
  const exemplos = (estado.dados && estado.dados.exemplos) || [];
  for (const ex of [...exemplos].reverse()) {
    const res = store.criar(lista, ex);
    if (!res.ok) { ui.mostrarMensagem('msg-lista', 'erro', res.erro); return; }
    lista = res.lista;
  }
  atualizarEstado({ ocorrencias: lista });
  ui.mostrarMensagem('msg-lista', 'sucesso', 'Exemplos fictícios carregados.');
}

/* ---------- Recursos do dispositivo ---------- */
async function aoLocalizar() {
  const btn = $('btn-localizar');
  btn.disabled = true;
  ui.mostrarMensagem('msg-geo', 'info', 'Obtendo localização…');
  try {
    const p = await obterLocalizacao();
    ui.preencherCoordenadas(p.latitude, p.longitude);
    ui.mostrarMensagem('msg-geo', 'sucesso', `Localização preenchida (precisão ≈ ${Math.round(p.precisao)} m). Você pode ajustar os valores.`);
  } catch (e) {
    ui.mostrarMensagem('msg-geo', 'erro', e.mensagem || 'Falha ao obter localização.');
  } finally {
    btn.disabled = false;
  }
}

async function aoEscolherFoto(ev) {
  const arquivo = ev.target.files && ev.target.files[0];
  if (!arquivo) return;
  ui.mostrarMensagem('msg-foto', 'info', 'Processando imagem…');
  try {
    const miniatura = await gerarMiniatura(arquivo);
    atualizarEstado({ foto: miniatura });
    ui.mostrarPreviaFoto(miniatura);
    ui.mostrarMensagem('msg-foto', 'sucesso', 'Foto reduzida e pronta para salvar.');
  } catch (e) {
    ui.mostrarMensagem('msg-foto', 'erro', e.message);
  } finally {
    ev.target.value = '';
  }
}

function aoRemoverFoto() {
  atualizarEstado({ foto: null });
  ui.mostrarPreviaFoto(null);
  ui.mostrarMensagem('msg-foto', 'info', 'Foto removida.');
}

function atualizarConexao() {
  const online = navigator.onLine;
  atualizarEstado({ online });
  ui.mostrarConexao(online);
  ui.anunciar(online ? 'Conexão restabelecida.' : 'Você está offline.');
}

/* ---------- Service Worker ---------- */
function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('service-worker.js').catch(() => {
    /* O app segue funcionando sem cache offline. */
  });
}

/* ---------- Inicialização ---------- */
function iniciar() {
  observar(renderizar);

  const lido = store.carregarOcorrencias();
  atualizarEstado({ ocorrencias: lido.lista });
  ui.desabilitarFormulario(true);
  if (!lido.ok) ui.mostrarMensagem('msg-lista', 'erro', lido.erro);
  else if (lido.aviso) ui.mostrarMensagem('msg-lista', 'info', lido.aviso);

  iniciarNavegacao((rota) => {
    atualizarEstado({ rota });
    ui.mostrarTela(rota);
  });

  $('form-ocorrencia').addEventListener('submit', aoEnviar);
  $('descricao').addEventListener('input', ui.atualizarContador);
  $('btn-limpar').addEventListener('click', () => { atualizarEstado({ foto: null }); ui.limparFormulario(); ui.mostrarPreviaFoto(null); ui.mostrarMensagem('msg-form', 'info', ''); });
  $('btn-cancelar-edicao').addEventListener('click', () => { resetarEdicao(); ui.mostrarMensagem('msg-form', 'info', ''); irPara('ocorrencias'); });
  $('btn-localizar').addEventListener('click', aoLocalizar);
  $('foto').addEventListener('change', aoEscolherFoto);
  $('btn-remover-foto').addEventListener('click', aoRemoverFoto);
  $('btn-exemplos').addEventListener('click', carregarExemplos);

  const lista = $('lista-ocorrencias');
  lista.addEventListener('click', aoClicarLista);
  lista.addEventListener('change', aoMudarLista);

  $('filtro-status').addEventListener('change', (e) => atualizarEstado({ filtro: { ...obterEstado().filtro, status: e.target.value } }));
  $('filtro-categoria').addEventListener('change', (e) => atualizarEstado({ filtro: { ...obterEstado().filtro, categoria: e.target.value } }));

  window.addEventListener('online', atualizarConexao);
  window.addEventListener('offline', atualizarConexao);
  ui.mostrarConexao(navigator.onLine);

  registrarServiceWorker();
  carregarDados();
}

iniciar();
