/* Tipos do modelo. Os dados guardados no celular (localStorage) têm este formato; ver README, seção Dados. */
export type Faixa = [number, number];
export type TipoExercicio = 'tronco' | 'perna' | 'isolado' | 'halter' | 'corpo';

/** Dado de fora (localStorage, backup, PDF): ainda não validado. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Cru = any;

export interface Exercicio {
  id: string; n: string; eq: string; a: string; s: number; r: Faixa; rt: string; p: number;
  m: string; tipo: TipoExercicio; uni: 0 | 1; nv: 0 | 1; img: string; foto: string;
}
export interface Treino {
  id: string; dia: string; nome: string; foco: string; c: string; cardio: Faixa; aq: string[]; al: string[]; ex: Exercicio[];
}
export interface Plano {
  titulo: string; nome: string; obs: string; validade: string; cardioTxt: string; treinos: Treino[];
}
export interface FichaGuardada { id: string; plano: Plano }

/** Uma série anotada. kg e r são texto digitado; f = "1" marcada; d = "1" lado direito feito (só unilateral); c = concluída (ver README, Campos de uma série). */
export interface Serie { kg?: string; r?: string; f?: string; c?: string; d?: string }
/** { 'AAAA-MM-DD': { 'treinoId-exercicioId': [série, ...] } } */
export type Registros = Record<string, Record<string, Serie[]>>;
/** Chaves de uma avaliação (ver README, Dados). Valores são texto digitado: cm, mm, kg ou %. */
export type CampoMedida =
  | 'peso' | 'cint' | 'pesc' | 'omb' | 'torax' | 'abd' | 'quad'
  | 'braRD' | 'braRE' | 'braCD' | 'braCE' | 'antD' | 'antE' | 'coxaD' | 'coxaE' | 'panD' | 'panE'
  | 'lomb' | 'lquad'
  | 'dpeit' | 'daxil' | 'dtric' | 'dsub' | 'dabd' | 'dsup' | 'dcoxa'
  | 'gord' | 'mmag' | 'agua';
export type Medida = Partial<Record<CampoMedida, string>>;
/** { 'AAAA-MM-DD': avaliação } */
export type Medidas = Record<string, Medida>;
/** Perfil opcional, só no celular: usado para idade, altura e faixas de referência. */
export type Sexo = 'm' | 'f' | '';
export interface Perfil { sexo: Sexo; nasc: string; altura: string }

/** O que fica salvo (S). */
export interface Estado {
  plano: Plano; fichaId: string; fichas: FichaGuardada[]; escolheu: boolean; abrirNaFicha: boolean; ultimoBackup: string;
  arquivo: Record<string, string>; logs: Registros; medidas: Medidas; perfil: Perfil; config: { check: Record<string, boolean> };
}
