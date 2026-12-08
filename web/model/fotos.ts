/* Imagens escolhidas pela pessoa. Ficam no IndexedDB, longe do localStorage,
   para nunca ocuparem o espaço das cargas e medidas. */
import { ID_FOTO } from './plano.ts';

export const Fotos=(()=>{
 const BANCO='sfo-fotos',LOJA='fotos',LADO=640,MAX_GIF=2*1024*1024,MAX_ARQUIVO=25*1024*1024,MAX_TEXTO=3*1024*1024;
 /* Só entram imagens embutidas; nunca um endereço externo. */
 const VALIDA=/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;
 const mapa=new Map<string,string>();
 let banco:IDBDatabase|null=null;
 const novoIdFoto=()=>'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);

 /* Carrega tudo na memória. Devolve quantas imagens há, ou -1 se não der para guardar imagens. */
 function abrir(){return new Promise(ok=>{
  try{const pedido=indexedDB.open(BANCO,1);
   pedido.onupgradeneeded=()=>pedido.result.createObjectStore(LOJA);
   pedido.onerror=()=>ok(-1);
   pedido.onsuccess=()=>{banco=pedido.result;
    const cursor=banco.transaction(LOJA).objectStore(LOJA).openCursor();
    cursor.onerror=()=>ok(-1);
    cursor.onsuccess=()=>{const c=cursor.result;if(!c){ok(mapa.size);return}
     if(typeof c.value==='string'&&VALIDA.test(c.value))mapa.set(String(c.key),c.value);c.continue()}}}
  catch(e){ok(-1)}})}

 function grava(acao:(l:IDBObjectStore)=>void){return new Promise<void>((ok,erro)=>{
  if(!banco){erro(new Error('Este aparelho não deixou o app guardar imagens.'));return}
  const t=banco.transaction(LOJA,'readwrite');acao(t.objectStore(LOJA));
  t.oncomplete=()=>ok();t.onerror=t.onabort=()=>erro(new Error('Não deu para guardar a imagem. Veja se há espaço no celular.'))})}

 const guardar=(id:string,dados:string)=>grava(l=>{l.put(dados,id)}).then(()=>{mapa.set(id,dados)});
 const apagar=(id:string)=>grava(l=>{l.delete(id)}).then(()=>{mapa.delete(id)},()=>{});

 const lerArquivo=(arq:Blob)=>new Promise<string>((ok,erro)=>{const l=new FileReader();l.onload=()=>ok(String(l.result));l.onerror=()=>erro(new Error('Não deu para ler o arquivo.'));l.readAsDataURL(arq)});
 const carrega=(src:string)=>new Promise<HTMLImageElement>((ok,erro)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>erro(new Error('Formato de imagem não reconhecido. Use JPG, PNG, WebP ou GIF.'));i.src=src});

 /* Reduz a imagem para o app e o backup ficarem leves. GIF vai como veio, para continuar animado. */
 async function preparar(arq:File):Promise<string>{
  if(!arq||arq.size>MAX_ARQUIVO)throw new Error('Imagem grande demais. Escolha uma de até 25 MB.');
  const bruto=await lerArquivo(arq),corpo=bruto.slice(bruto.indexOf(',')+1);
  /* Alguns seletores não informam o tipo: confere o começo do arquivo. */
  if(corpo.startsWith('R0lGOD')){if(arq.size>MAX_GIF)throw new Error('GIF grande demais. Escolha um de até 2 MB.');
   const gif='data:image/gif;base64,'+corpo;await carrega(gif);return gif}
  const img=await carrega('data:'+(/^image\//.test(arq.type)?arq.type:'image/jpeg')+';base64,'+corpo);
  const esc=Math.min(1,LADO/Math.max(img.naturalWidth,img.naturalHeight)),tela=document.createElement('canvas');
  tela.width=Math.max(1,Math.round(img.naturalWidth*esc));tela.height=Math.max(1,Math.round(img.naturalHeight*esc));
  const g=tela.getContext('2d') as CanvasRenderingContext2D;g.fillStyle='#fff';g.fillRect(0,0,tela.width,tela.height);g.drawImage(img,0,0,tela.width,tela.height);
  const saida=tela.toDataURL('image/jpeg',.78);
  if(!VALIDA.test(saida))throw new Error('Não deu para preparar essa imagem.');
  return saida}

 /* Prepara, guarda e devolve o id da imagem. */
 async function adicionar(arq:File){const dados=await preparar(arq),id=novoIdFoto();await guardar(id,dados);return id}

 const exportar=(ids:string[])=>Object.fromEntries([...new Set(ids)].filter(id=>mapa.has(id)).map(id=>[id,mapa.get(id) as string]));
 /* Restaura as imagens de um backup. Devolve quantas não puderam ser gravadas. */
 async function importar(obj:unknown){let falhas=0;
  for(const[id,dados]of Object.entries((obj&&typeof obj==='object'?obj:{}) as Record<string,unknown>)){
   if(!ID_FOTO.test(id)||typeof dados!=='string'||dados.length>MAX_TEXTO||!VALIDA.test(dados))continue;
   try{await guardar(id,dados)}catch(e){falhas++}}
  return falhas}

 return{abrir,adicionar,apagar,exportar,importar,url:(id:string)=>mapa.get(id)||''}})();
