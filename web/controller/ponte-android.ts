import { dentro } from './importar.ts';

/* window.Android só existe dentro do app; no navegador valem os recursos da própria página. */
export const app=window.Android||null;
