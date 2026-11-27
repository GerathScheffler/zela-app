/* Persistência no localStorage com tratamento de erros.
   Todas as operações retornam { ok, lista?, erro? } e nunca lançam exceções. */
const CHAVE = 'zela:ocorrencias:v1';
const STATUS_VALIDOS = ['aberta', 'andamento', 'resolvida'];

function registroValido(r) {
  return r && typeof r === 'object' && typeof r.id === 'string' &&
    typeof r.titulo === 'string' && typeof r.categoria === 'string' &&
    STATUS_VALIDOS.includes(r.status) &&
    (r.foto == null || (typeof r.foto === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(r.foto)));
}

export function carregarOcorrencias() {
  let bruto = null;
  try {
    bruto = localStorage.getItem(CHAVE);
    if (!bruto) return { ok: true, lista: [] };
    const dados = JSON.parse(bruto);
    if (!Array.isArray(dados)) throw new Error('Formato inesperado');
    const lista = dados.filter(registroValido);
    const descartados = dados.length - lista.length;
    return { ok: true, lista, aviso: descartados ? `${descartados} registro(s) inválido(s) foram ignorados.` : '' };
  } catch (e) {
    try { if (bruto) localStorage.setItem(CHAVE + ':corrompido', bruto); } catch (_) { /* ignora */ }
    return { ok: false, lista: [], erro: 'Os dados salvos estavam ilegíveis e foram ignorados. A aplicação iniciou vazia.' };
  }
}

export function salvarOcorrencias(lista) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
    return { ok: true, lista };
  } catch (e) {
    const cheio = e && (e.name === 'QuotaExceededError' || e.code === 22);
    return { ok: false, erro: cheio
      ? 'Armazenamento do navegador cheio. Remova ocorrências ou use uma foto menor.'
      : 'Não foi possível salvar no navegador (armazenamento indisponível).' };
  }
}

function novoId() {
  return 'z' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function criar(lista, valores) {
  const agora = new Date().toISOString();
  const registro = { ...valores, id: novoId(), status: valores.status || 'aberta', criadoEm: agora, atualizadoEm: agora };
  return salvarOcorrencias([registro, ...lista]);
}

export function atualizar(lista, id, campos) {
  if (!lista.some((r) => r.id === id)) return { ok: false, erro: 'Ocorrência não encontrada.' };
  const nova = lista.map((r) => (r.id === id ? { ...r, ...campos, atualizadoEm: new Date().toISOString() } : r));
  return salvarOcorrencias(nova);
}

export function remover(lista, id) {
  return salvarOcorrencias(lista.filter((r) => r.id !== id));
}
