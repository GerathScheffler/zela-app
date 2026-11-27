/* Validação e normalização dos campos do formulário (antes de alterar o estado). */
const limpar = (v) => String(v ?? '').trim();
const colapsar = (v) => limpar(v).replace(/\s+/g, ' ');

function lerCoordenada(texto) {
  const t = limpar(texto).replace(',', '.');
  if (t === '') return null;
  if (!/^-?\d+(\.\d+)?$/.test(t)) return NaN;
  return Number(t);
}

export function validarOcorrencia(bruto, dados) {
  const erros = {};
  const v = {
    categoria: limpar(bruto.categoria),
    titulo: colapsar(bruto.titulo),
    descricao: limpar(bruto.descricao),
    bairro: limpar(bruto.bairro),
    gravidade: limpar(bruto.gravidade),
    referencia: colapsar(bruto.referencia)
  };

  if (!v.categoria) erros.categoria = 'Escolha uma categoria.';
  else if (!dados.categorias.some((c) => c.id === v.categoria)) erros.categoria = 'Categoria inválida.';

  if (!v.titulo) erros.titulo = 'Informe um título.';
  else if (v.titulo.length < 5) erros.titulo = 'O título precisa ter ao menos 5 caracteres.';
  else if (v.titulo.length > 80) erros.titulo = 'O título pode ter no máximo 80 caracteres.';

  if (!v.descricao) erros.descricao = 'Descreva o problema.';
  else if (v.descricao.length < 10) erros.descricao = 'A descrição precisa ter ao menos 10 caracteres.';
  else if (v.descricao.length > 500) erros.descricao = 'A descrição pode ter no máximo 500 caracteres.';

  if (!v.bairro) erros.bairro = 'Escolha um bairro.';
  else if (!dados.bairros.includes(v.bairro)) erros.bairro = 'Bairro inválido.';

  if (!v.gravidade) erros.gravidade = 'Selecione a gravidade.';
  else if (!dados.gravidades.some((g) => g.id === v.gravidade)) erros.gravidade = 'Gravidade inválida.';

  if (v.referencia.length > 100) erros.referencia = 'O ponto de referência pode ter no máximo 100 caracteres.';

  const lat = lerCoordenada(bruto.latitude);
  const lon = lerCoordenada(bruto.longitude);
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    erros.localizacao = 'Use apenas números, por exemplo -10.88.';
  } else if ((lat === null) !== (lon === null)) {
    erros.localizacao = 'Preencha latitude e longitude juntas, ou deixe ambas em branco.';
  } else if (lat !== null && (lat < -90 || lat > 90 || lon < -180 || lon > 180)) {
    erros.localizacao = 'Coordenadas fora do intervalo válido (latitude ±90, longitude ±180).';
  } else if (lat !== null) {
    v.latitude = Number(lat.toFixed(5));
    v.longitude = Number(lon.toFixed(5));
  }

  return { valores: v, erros, valido: Object.keys(erros).length === 0 };
}
