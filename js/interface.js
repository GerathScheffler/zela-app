/* Renderização e manipulação do DOM. Não contém regras de negócio nem acessa o armazenamento. */
const $ = (id) => document.getElementById(id);

function el(tag, atributos = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v;
    else if (k === 'texto') e.textContent = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  filhos.flat().forEach((f) => e.append(f));
  return e;
}

const porId = (lista, id) => lista && lista.find((x) => x.id === id);

/* ---------- Mensagens e acessibilidade ---------- */
export function anunciar(texto) {
  const r = $('anuncios');
  r.textContent = '';
  setTimeout(() => { r.textContent = texto; }, 50);
}

export function mostrarMensagem(id, tipo, texto) {
  const m = $(id);
  if (!texto) { m.hidden = true; m.textContent = ''; return; }
  m.className = 'mensagem mensagem-' + tipo;
  m.textContent = texto;
  m.hidden = false;
}

/* ---------- Navegação ---------- */
export function mostrarTela(rota) {
  document.querySelectorAll('[data-tela]').forEach((s) => { s.hidden = s.dataset.tela !== rota; });
  document.querySelectorAll('.menu a').forEach((a) => {
    if (a.dataset.rota === rota) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const titulo = document.querySelector(`[data-tela="${rota}"] h1`);
  document.title = (titulo ? titulo.textContent.replace(/\.\s*Zele\.$/, '') + ' — ' : '') + 'Zela';
  window.scrollTo(0, 0);
  const main = $('conteudo');
  main.focus({ preventScroll: true });
}

/* ---------- Conexão ---------- */
export function mostrarConexao(online) {
  const banner = $('banner-conexao');
  const ind = $('indicador-conexao');
  ind.textContent = online ? '● Online' : '● Offline';
  ind.className = 'indicador ' + (online ? 'indicador-on' : 'indicador-off');
  banner.hidden = online;
  banner.textContent = online ? '' : 'Você está sem conexão. O Zela continua funcionando e seus dados ficam salvos neste aparelho.';
}

/* ---------- Dados (fetch) ---------- */
export function renderStatusDados(estado, aoTentarNovamente) {
  const c = $('status-dados');
  c.textContent = '';
  c.className = 'status-dados status-' + estado.carregamento;
  if (estado.carregamento === 'carregando') {
    c.append('⏳ Carregando categorias e bairros…');
  } else if (estado.carregamento === 'falha') {
    c.append(el('span', { texto: '⚠️ ' + estado.erroCarregamento + ' ' }));
    const b = el('button', { type: 'button', class: 'botao botao-pequeno botao-secundario', texto: 'Tentar novamente' });
    b.addEventListener('click', aoTentarNovamente);
    c.append(b);
  } else {
    c.append('✅ Categorias e bairros carregados.');
  }
}

export function preencherOpcoes(dados) {
  const preencher = (id, itens, rotuloVazio) => {
    const s = $(id);
    const atual = s.value;
    s.textContent = '';
    s.append(el('option', { value: '', texto: rotuloVazio }));
    itens.forEach(([v, t]) => s.append(el('option', { value: v, texto: t })));
    s.value = atual;
  };
  const cats = dados.categorias.map((c) => [c.id, `${c.icone} ${c.nome}`]);
  preencher('categoria', cats, 'Selecione…');
  preencher('bairro', dados.bairros.map((b) => [b, b]), 'Selecione…');
  preencher('filtro-categoria', [], 'Todas');
  preencher('filtro-status', [], 'Todas');
  dados.categorias.forEach((c) => $('filtro-categoria').append(el('option', { value: c.id, texto: `${c.icone} ${c.nome}` })));
  dados.status.forEach((s) => $('filtro-status').append(el('option', { value: s.id, texto: s.nome })));
  $('filtro-categoria').options[0].value = 'todas';
  $('filtro-status').options[0].value = 'todas';

  const grupo = $('grupo-gravidade');
  const marcada = grupo.querySelector('input:checked')?.value;
  grupo.textContent = '';
  dados.gravidades.forEach((g) => {
    const id = 'gravidade-' + g.id;
    const input = el('input', { type: 'radio', name: 'gravidade', id, value: g.id, required: true, checked: g.id === marcada });
    grupo.append(el('label', { class: 'opcao opcao-' + g.id, for: id }, input, el('span', {}, el('strong', { texto: g.nome }), el('small', { texto: g.descricao }))));
  });
}

export function desabilitarFormulario(desabilitado) {
  $('form-ocorrencia').querySelectorAll('input, select, textarea, button').forEach((c) => { c.disabled = desabilitado; });
}

/* ---------- Formulário ---------- */
const CAMPOS_ERRO = ['categoria', 'titulo', 'descricao', 'bairro', 'gravidade', 'localizacao', 'referencia'];

export function limparErros() {
  CAMPOS_ERRO.forEach((c) => {
    const p = $('erro-' + c);
    p.hidden = true; p.textContent = '';
  });
  $('form-ocorrencia').querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
}

export function mostrarErros(erros) {
  limparErros();
  const ordem = CAMPOS_ERRO.filter((c) => erros[c]);
  ordem.forEach((c) => {
    const p = $('erro-' + c);
    p.textContent = '⚠ ' + erros[c];
    p.hidden = false;
    if (c === 'localizacao') {
      $('latitude').setAttribute('aria-invalid', 'true');
      $('longitude').setAttribute('aria-invalid', 'true');
    } else if (c === 'gravidade') {
      /* radio group: sinalizado pela mensagem */
    } else {
      $(c).setAttribute('aria-invalid', 'true');
    }
  });
  if (ordem.length) {
    const c = ordem[0];
    const alvo = c === 'gravidade' ? document.querySelector('input[name="gravidade"]') : c === 'localizacao' ? $('latitude') : $(c);
    if (alvo) alvo.focus();
  }
}

export function lerFormulario() {
  const f = $('form-ocorrencia');
  return {
    categoria: f.categoria.value,
    titulo: f.titulo.value,
    descricao: f.descricao.value,
    bairro: f.bairro.value,
    gravidade: (f.querySelector('input[name="gravidade"]:checked') || {}).value || '',
    latitude: f.latitude.value,
    longitude: f.longitude.value,
    referencia: f.referencia.value
  };
}

export function preencherFormulario(r) {
  const f = $('form-ocorrencia');
  f.categoria.value = r.categoria || '';
  f.titulo.value = r.titulo || '';
  f.descricao.value = r.descricao || '';
  f.bairro.value = r.bairro || '';
  const radio = f.querySelector(`input[name="gravidade"][value="${r.gravidade}"]`);
  if (radio) radio.checked = true;
  f.latitude.value = r.latitude ?? '';
  f.longitude.value = r.longitude ?? '';
  f.referencia.value = r.referencia || '';
  atualizarContador();
}

export function limparFormulario() {
  $('form-ocorrencia').reset();
  limparErros();
  mostrarMensagem('msg-geo', 'info', '');
  mostrarMensagem('msg-foto', 'info', '');
  atualizarContador();
}

export function atualizarContador() {
  $('contador-descricao').textContent = `${$('descricao').value.length}/500`;
}

export function modoEdicao(editando) {
  $('titulo-registrar').textContent = editando ? 'Editar ocorrência' : 'Registrar ocorrência';
  $('btn-salvar').textContent = editando ? 'Salvar alterações' : 'Registrar ocorrência';
  $('btn-cancelar-edicao').hidden = !editando;
  $('btn-limpar').hidden = editando;
}

export function mostrarPreviaFoto(dataUrl) {
  $('previa-foto').hidden = !dataUrl;
  if (dataUrl) $('img-previa').src = dataUrl; else $('img-previa').removeAttribute('src');
}

export function preencherCoordenadas(lat, lon) {
  $('latitude').value = lat.toFixed(5);
  $('longitude').value = lon.toFixed(5);
}

/* ---------- Listagem ---------- */
export function formatarData(iso) {
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function filtrar(lista, filtro) {
  return lista.filter((r) =>
    (filtro.status === 'todas' || r.status === filtro.status) &&
    (filtro.categoria === 'todas' || r.categoria === filtro.categoria));
}

function cartao(r, dados) {
  const cat = porId(dados.categorias, r.categoria) || { nome: r.categoria, icone: '📍' };
  const grav = porId(dados.gravidades, r.gravidade);
  const selId = 'status-' + r.id;
  const seletor = el('select', { id: selId, 'data-acao': 'status', 'data-id': r.id },
    dados.status.map((s) => el('option', { value: s.id, texto: s.nome, selected: s.id === r.status })));

  const meta = [r.bairro];
  if (r.referencia) meta.push('Ref.: ' + r.referencia);
  if (typeof r.latitude === 'number') meta.push(`GPS: ${r.latitude}, ${r.longitude}`);

  return el('li', { class: 'cartao status-' + r.status, 'data-id': r.id },
    el('div', { class: 'cartao-topo' },
      el('span', { class: 'etiqueta', texto: `${cat.icone} ${cat.nome}` }),
      grav && el('span', { class: 'etiqueta gravidade-' + r.gravidade, texto: 'Gravidade ' + grav.nome.toLowerCase() })),
    el('h3', { texto: r.titulo }),
    el('p', { class: 'cartao-desc', texto: r.descricao }),
    r.foto && el('img', { class: 'miniatura', src: r.foto, alt: 'Foto da ocorrência: ' + r.titulo, width: 160, height: 120, loading: 'lazy' }),
    el('p', { class: 'meta', texto: meta.join(' · ') }),
    el('p', { class: 'meta', texto: 'Registrada em ' + formatarData(r.criadoEm) }),
    el('div', { class: 'cartao-status' }, el('label', { for: selId, texto: 'Situação' }), seletor),
    el('div', { class: 'acoes' },
      el('button', { type: 'button', class: 'botao botao-pequeno botao-secundario', 'data-acao': 'editar', 'data-id': r.id, 'aria-label': 'Editar ' + r.titulo, texto: '✏️ Editar' }),
      el('button', { type: 'button', class: 'botao botao-pequeno botao-secundario', 'data-acao': 'compartilhar', 'data-id': r.id, 'aria-label': 'Compartilhar ' + r.titulo, texto: '📤 Compartilhar' }),
      el('button', { type: 'button', class: 'botao botao-pequeno botao-perigo', 'data-acao': 'excluir', 'data-id': r.id, 'aria-label': 'Excluir ' + r.titulo, texto: '🗑️ Excluir' })));
}

export function renderLista(estado) {
  const lista = $('lista-ocorrencias');
  lista.textContent = '';
  if (!estado.dados) return;
  const visiveis = filtrar(estado.ocorrencias, estado.filtro);
  visiveis.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  visiveis.forEach((r) => lista.append(cartao(r, estado.dados)));
  const total = estado.ocorrencias.length;
  $('vazio').hidden = visiveis.length > 0;
  $('vazio').querySelector('p').textContent = total === 0 ? 'Você ainda não registrou nenhuma ocorrência.' : 'Nenhuma ocorrência corresponde aos filtros.';
  $('btn-exemplos').hidden = total !== 0;
  $('contagem').textContent = total ? `${visiveis.length} de ${total} ocorrência(s)` : '';
}

/* ---------- Início ---------- */
export function renderInicio(estado) {
  const o = estado.ocorrencias;
  const itens = [
    ['Total', o.length, ''],
    ['Abertas', o.filter((r) => r.status === 'aberta').length, 'aberta'],
    ['Em andamento', o.filter((r) => r.status === 'andamento').length, 'andamento'],
    ['Resolvidas', o.filter((r) => r.status === 'resolvida').length, 'resolvida']
  ];
  const painel = $('painel-resumo');
  painel.textContent = '';
  itens.forEach(([rotulo, n, cls]) => painel.append(el('li', { class: 'numero ' + cls }, el('strong', { texto: String(n) }), el('span', { texto: rotulo }))));

  const rec = $('lista-recentes');
  rec.textContent = '';
  const recentes = [...o].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).slice(0, 3);
  if (!recentes.length) rec.append(el('li', { class: 'vazio-linha', texto: 'Nada registrado ainda. Que tal começar?' }));
  recentes.forEach((r) => {
    const s = porId(estado.dados && estado.dados.status, r.status);
    rec.append(el('li', { class: 'recente status-' + r.status }, el('strong', { texto: r.titulo }), el('span', { texto: `${r.bairro} · ${s ? s.nome : r.status}` })));
  });
}
