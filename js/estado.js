/* Estado global da aplicação e mecanismo simples de observação. */
const estado = {
  dados: null,              // conteúdo de data/dados.json
  carregamento: 'carregando', // 'carregando' | 'sucesso' | 'falha'
  erroCarregamento: '',
  ocorrencias: [],
  filtro: { status: 'todas', categoria: 'todas' },
  rota: 'inicio',
  editandoId: null,
  foto: null,               // dataURL da miniatura em edição
  online: true
};

const ouvintes = new Set();

export function obterEstado() {
  return estado;
}

export function atualizarEstado(parcial) {
  Object.assign(estado, parcial);
  ouvintes.forEach((fn) => fn(estado));
}

export function observar(fn) {
  ouvintes.add(fn);
}
