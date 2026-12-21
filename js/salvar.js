// =====================================================================
// VELAS DO ABISMO — ONDE O PROGRESSO É GUARDADO
// Hoje: no navegador (localStorage). Com servidor, troque só este arquivo.
// =====================================================================
const CHAVE_SAVE = 'velas-do-abismo-v1';
const Salvar = {
  carregar() { try { const d = JSON.parse(localStorage.getItem(CHAVE_SAVE) || 'null'); if (d) return d; } catch (e) {} return window.claude?.hot?.data?.capitao ? window.claude.hot.data : null; },
  gravar(S) { S.last = Date.now(); try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(S)); return true; } catch (e) { return false; } },
  apagar() { try { localStorage.removeItem(CHAVE_SAVE); Object.keys(localStorage).filter(k => k.startsWith(CHAVE_SAVE + '-folha-')).forEach(k => localStorage.removeItem(k)); } catch (e) {} for (const k in Salvar._f) Salvar.folhaKey(k, null); },
  // Folha de sprites enviada pelo jogador (já limpa), uma por personagem.
  // tipo '' = folha do personagem, 'esp' = animação da habilidade especial
  // As imagens ficam no IndexedDB (cabe muito mais que os ~5 MB do localStorage); _f é a cópia em memória.
  folhaCarregar(id, tipo = '') { const k = CHAVE_SAVE + '-folha-' + id + (tipo ? '-' + tipo : ''); if (k in Salvar._f) return Salvar._f[k]; try { return localStorage.getItem(k); } catch (e) { return null; } },
  // Nomes e textos que o jogador deu a um personagem (nome, título, nomes das habilidades).
  persoCarregar(id) { try { return JSON.parse(localStorage.getItem(CHAVE_SAVE + '-perso-' + id) || 'null'); } catch (e) { return null; } },
  persoGravar(id, o) { const k = CHAVE_SAVE + '-perso-' + id; try { if (o) localStorage.setItem(k, JSON.stringify(o)); else localStorage.removeItem(k); return true; } catch (e) { return false; } },
  folhaFmt(id, tipo = '', fmt) { const k = CHAVE_SAVE + '-folha-' + id + (tipo ? '-' + tipo : '') + '-fmt'; try { if (fmt === undefined) return localStorage.getItem(k) || ''; if (fmt) localStorage.setItem(k, fmt); else localStorage.removeItem(k); } catch (e) { return ''; } },
  folhaGravar(id, url, tipo = '') { return Salvar.folhaKey(CHAVE_SAVE + '-folha-' + id + (tipo ? '-' + tipo : ''), url); },
  _f: {}, _db: null,
  folhaKey(k, url) {
    try { localStorage.removeItem(k); } catch (e) {}
    if (!Salvar._db) { try { if (url) localStorage.setItem(k, url); return true; } catch (e) { return false; } } // sem IndexedDB: localStorage mesmo
    if (url) Salvar._f[k] = url; else delete Salvar._f[k];
    try { const st = Salvar._db.transaction('folhas', 'readwrite').objectStore('folhas'); if (url) st.put(url, k); else st.delete(k); } catch (e) {}
    return true;
  },
  // Abre o IndexedDB, carrega as imagens para a memória e muda para lá as que estavam no localStorage.
  abrirFolhas() { return new Promise(ok => {
    let rq; try { rq = indexedDB.open(CHAVE_SAVE + '-imagens', 1); } catch (e) { ok(false); return; }
    rq.onupgradeneeded = () => rq.result.createObjectStore('folhas');
    rq.onerror = () => ok(false);
    rq.onsuccess = () => { const db = rq.result, st = db.transaction('folhas', 'readonly').objectStore('folhas'), cur = st.openCursor();
      cur.onsuccess = () => { const c = cur.result; if (c) { Salvar._f[c.key] = c.value; c.continue(); return; }
        Salvar._db = db;
        try { Object.keys(localStorage).filter(k => k.startsWith(CHAVE_SAVE + '-folha-') && !k.endsWith('-fmt')).forEach(k => Salvar.folhaKey(k, localStorage.getItem(k))); } catch (e) {}
        ok(true); };
      cur.onerror = () => ok(false); };
  }); }
};
