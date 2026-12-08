/* Globais que não vêm do TypeScript: o pdf.js (vendor/, carregado sob demanda) e o que o Java do Android chama ou injeta. */
declare const pdfjsLib: any;
declare function backupSalvo(ok: boolean, msg?: string): void;
interface Window {
  Android?: any;
  webkitAudioContext?: typeof AudioContext;
  retomar: () => void;
  voltar: () => boolean;
  backupSalvo: (ok: boolean, msg?: string) => void;
}
