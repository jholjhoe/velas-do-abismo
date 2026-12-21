// =====================================================================
// VELAS DO ABISMO — ONDE O PROGRESSO É GUARDADO
// Hoje: no navegador (localStorage). Com servidor, troque só este arquivo.
// =====================================================================
const CHAVE_SAVE = 'velas-do-abismo-v1';
const Salvar = {
  carregar() { try { const d = JSON.parse(localStorage.getItem(CHAVE_SAVE) || 'null'); if (d) return d; } catch (e) {} return window.claude?.hot?.data?.capitao ? window.claude.hot.data : null; },
  gravar(S) { S.last = Date.now(); try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(S)); return true; } catch (e) { return false; } },
  apagar() { try { localStorage.removeItem(CHAVE_SAVE); } catch (e) {} }
};
