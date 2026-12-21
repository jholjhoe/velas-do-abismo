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
  // tipo '' = folha do personagem, 'esp' = animação da habilidade especial
  folhaCarregar(id, tipo = '') { try { return localStorage.getItem(CHAVE_SAVE + '-folha-' + id + (tipo ? '-' + tipo : '')); } catch (e) { return null; } },
  // Nomes e textos que o jogador deu a um personagem (nome, título, nomes das habilidades).
  persoCarregar(id) { try { return JSON.parse(localStorage.getItem(CHAVE_SAVE + '-perso-' + id) || 'null'); } catch (e) { return null; } },
  persoGravar(id, o) { const k = CHAVE_SAVE + '-perso-' + id; try { if (o) localStorage.setItem(k, JSON.stringify(o)); else localStorage.removeItem(k); return true; } catch (e) { return false; } },
  folhaFmt(id, tipo = '', fmt) { const k = CHAVE_SAVE + '-folha-' + id + (tipo ? '-' + tipo : '') + '-fmt'; try { if (fmt === undefined) return localStorage.getItem(k) || ''; if (fmt) localStorage.setItem(k, fmt); else localStorage.removeItem(k); } catch (e) { return ''; } },
  folhaGravar(id, url, tipo = '') { const k = CHAVE_SAVE + '-folha-' + id + (tipo ? '-' + tipo : ''); try { if (url) localStorage.setItem(k, url); else localStorage.removeItem(k); return true; } catch (e) { return false; } }
};
