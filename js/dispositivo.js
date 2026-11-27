/* Recursos do dispositivo: geolocalização, imagem (canvas), compartilhamento/área de transferência. */

export function obterLocalizacao() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject({ codigo: 'indisponivel', mensagem: 'Geolocalização indisponível neste navegador. Informe as coordenadas ou um ponto de referência manualmente.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, precisao: pos.coords.accuracy }),
      (err) => {
        const mensagens = {
          1: 'Permissão de localização negada. Você pode informar as coordenadas ou um ponto de referência manualmente.',
          2: 'Não foi possível determinar a posição. Informe manualmente.',
          3: 'Tempo esgotado ao obter a posição. Tente novamente ou informe manualmente.'
        };
        reject({ codigo: err.code, mensagem: mensagens[err.code] || 'Falha ao obter localização. Informe manualmente.' });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

/* Lê a imagem escolhida e gera uma miniatura JPEG via canvas (economiza o localStorage). */
export function gerarMiniatura(arquivo, lado = 480, qualidade = 0.7) {
  return new Promise((resolve, reject) => {
    if (!arquivo || !arquivo.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem.'));
      return;
    }
    if (arquivo.size > 15 * 1024 * 1024) {
      reject(new Error('Imagem muito grande (máximo 15 MB).'));
      return;
    }
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      try {
        const escala = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', qualidade));
      } catch (e) {
        reject(new Error('Não foi possível processar a imagem.'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Não foi possível ler a imagem.')); };
    img.src = url;
  });
}

function copiarLegado(texto) {
  const area = document.createElement('textarea');
  area.value = texto;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
  area.remove();
  return ok;
}

/* Retorna 'compartilhado' | 'copiado' | 'cancelado' | 'falha'. */
export async function compartilhar(titulo, texto) {
  if (navigator.share) {
    try {
      await navigator.share({ title: titulo, text: texto });
      return 'compartilhado';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelado';
    }
  }
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return 'copiado';
    }
  } catch (_) { /* tenta o método legado */ }
  return copiarLegado(texto) ? 'copiado' : 'falha';
}
