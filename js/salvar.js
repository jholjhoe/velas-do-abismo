// =====================================================================
// VELAS DO ABISMO — ONDE O PROGRESSO É GUARDADO
// Hoje: no navegador (localStorage). Com servidor, troque só este arquivo.
// =====================================================================
const CHAVE_SAVE = 'velas-do-abismo-v1';
const Salvar = {
  carregar() { try { const d = JSON.parse(localStorage.getItem(CHAVE_SAVE) || 'null'); if (d) return d; } catch (e) {} return window.claude?.hot?.data?.capitao ? window.claude.hot.data : null; },
  gravar(S) { S.last = Date.now(); try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(S)); return true; } catch (e) { return false; } },
  apagar() { try { localStorage.removeItem(CHAVE_SAVE); Object.keys(localStorage).filter(k => k.startsWith(CHAVE_SAVE + '-folha-')).forEach(k => localStorage.removeItem(k)); } catch (e) {} },
  // Folha de sprites enviada pelo jogador (já limpa), uma por personagem.
  folhaCarregar(id) { try { return localStorage.getItem(CHAVE_SAVE + '-folha-' + id); } catch (e) { return null; } },
  folhaGravar(id, url) { try { if (url) localStorage.setItem(CHAVE_SAVE + '-folha-' + id, url); else localStorage.removeItem(CHAVE_SAVE + '-folha-' + id); return true; } catch (e) { return false; } }
};
