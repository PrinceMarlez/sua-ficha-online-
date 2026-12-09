/* Tema claro/escuro. Sem escolha salva, vale o do sistema (CSS: light-dark); com escolha, data-theme força um dos dois.
   A escolha fica numa chave própria do localStorage, fora do backup: é preferência deste aparelho. */
export type Tema = 'light' | 'dark';
const CHAVE = 'pm-tema';

const salvo = (): Tema | '' => {
  try { const t = localStorage.getItem(CHAVE); return t === 'light' || t === 'dark' ? t : ''; } catch (e) { return ''; }
};
/** O tema que está na tela agora (o escolhido, ou o do sistema). */
export const temaAtual = (): Tema => salvo() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
export function aplicaTema(): void {
  const t = salvo(), raiz = document.documentElement;
  if (t) raiz.dataset.theme = t; else delete raiz.dataset.theme;
}
export function alternaTema(): void {
  try { localStorage.setItem(CHAVE, temaAtual() === 'dark' ? 'light' : 'dark'); } catch (e) { /* sem armazenamento: não troca */ }
  aplicaTema();
}
aplicaTema();
