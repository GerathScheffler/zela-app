/* Roteamento por hash: #/inicio, #/registrar, #/ocorrencias, #/sobre */
export const ROTAS = ['inicio', 'registrar', 'ocorrencias', 'sobre'];
const PADRAO = 'inicio';

export function rotaAtual() {
  const nome = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  return ROTAS.includes(nome) ? nome : PADRAO;
}

export function irPara(rota) {
  if (location.hash !== '#/' + rota) location.hash = '#/' + rota;
}

export function iniciarNavegacao(aoMudar) {
  const tratar = () => {
    const rota = rotaAtual();
    // Normaliza a URL quando a rota é desconhecida ou vazia.
    if (location.hash !== '#/' + rota) {
      history.replaceState(null, '', '#/' + rota);
    }
    aoMudar(rota);
  };
  window.addEventListener('hashchange', tratar);
  tratar();
}
