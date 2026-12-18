// Route positions are for display only. All saves keep the original level IDs.
const sample = [0,1,2,3,4,5,6,7,8,9,10,11,12,14,20,22,24,30,31,34,40,41,44,50,51,52,60,61,70,80];
let premium = !DEMO && !!window.PlayStore?.owned();
const limited = () => !DEMO && !premium;
const positionOf = i => limited()?sample.indexOf(i):i;
const levelAt = pos => limited()?sample[pos]:pos;
const routeLength = () => limited()?sample.length:TOTAL;
const codeLimit = () => limited()?10:30;
const chapterFor = i => Math.floor(positionOf(i)/10);
const chapterList = () => limited()?[CHAPTERS[0],{...CHAPTERS[1],sub:words('Machines et portails','Machines and portals','Máquinas y portales','Maschinen und Portale','Máquinas e portais')},{...CHAPTERS[2],name:words('Vertige','Vertigo','Vértigo','Höhenflug','Vertigem'),sub:words('Gravité, câbles et tours','Gravity, circuits and towers','Gravedad, cables y torres','Schwerkraft und Türme','Gravidade e torres')}]:CHAPTERS;
const downloadText=words('30 niveaux gratuits sur Android ↗','30 free levels on Android ↗','30 niveles gratis en Android ↗','30 Gratislevel auf Android ↗','30 fases grátis no Android ↗');
function pathCount(gold){
 let n=0;
 for(let i=0;i<codeLimit();i++)if([codeProgress.path[i],codeProgress.legacy[i]].some(b=>gold?b?.best?.gold:b?.best))n++;
 return n;
}
function offer(){
 if(DEMO)return;
 returnTo='home';switchScreen('premium');
 const body=$('#content');body.replaceChildren();
 $('#heading').textContent='Prison 888';
 const store=window.PlayStore;
 const state=store?.status()||'web';
 const price=store?.amount();
 const put=(tag,value,parent=body)=>{
  const el=document.createElement(tag);el.textContent=value;parent.append(el);return el
 };
 const card=put('div','');card.id='premiumCard';
 const art=put('canvas','',card);art.width=art.height=180;
 renderSkinIcon(art,19,'happy');
 put('strong',premium?'Premium ✓':'Premium',card);
 put('small',words('Achat unique · Sans abonnement','Pay once · No subscription','Pago único · Sin suscripción','Einmalkauf · Kein Abo','Compra única · Sem assinatura'),card);
 put('div',words('+70 niveaux Évasion','+70 Escape levels','+70 niveles de Fuga','+70 Fluchtlevel','+70 fases de Fuga'),card);
 put('div',words('+20 cellules Code secret','+20 Secret Code cells','+20 celdas de Código secreto','+20 Geheimcode-Zellen','+20 celas de Código secreto'),card);
 put('div',words('Bille exclusive Prisma','Exclusive Prisma marble','Canica exclusiva Prisma','Exklusive Prisma-Kugel','Bolinha exclusiva Prisma'),card);
 const msg={
 offline:words('Google Play indisponible. Réessaie plus tard.','Google Play unavailable. Try again later.','Google Play no disponible.','Google Play nicht verfügbar.','Google Play indisponível.'),
 empty:words('Aucun achat sur ce compte.','No purchase found on this account.','Sin compras en esta cuenta.','Kein Kauf für dieses Konto.','Nenhuma compra nesta conta.'),
 cancel:words('Achat annulé.','Purchase cancelled.','Compra cancelada.','Kauf abgebrochen.','Compra cancelada.'),
 pending:words('Paiement en attente de confirmation.','Payment pending.','Pago pendiente.','Zahlung ausstehend.','Pagamento pendente.'),
 loading:'Google Play…',
 ack:words('Reconnecte-toi pour confirmer ton achat.','Reconnect to confirm your purchase.','Conéctate para confirmar la compra.','Zum Bestätigen erneut verbinden.','Reconecte para confirmar a compra.')
 }[state];
 if(msg)put('p',msg).setAttribute('role','status');
 const button=(label,fn)=>{const b=put('button',label);b.className='row';b.onclick=fn;return b};
 if(!premium&&price&&['ready','empty','cancel'].includes(state)){
  const buy=button(words('Débloquer','Unlock','Desbloquear','Freischalten','Desbloquear')+' · '+price,()=>{buy.disabled=true;store.buy()});
  buy.id='buy';
 }
 if(store&&(!premium||state==='ack')){
  const restore=button(words('Restaurer mes achats','Restore purchases','Restaurar compras','Käufe wiederherstellen','Restaurar compras'),()=>store.restore());
  restore.id='restore';restore.disabled=state==='loading';
 }else if(!store)button('Google Play ↗',()=>location.href=playUrl);
 button(tr('Accueil','Home'),goHome);
}
window.updatePremium=()=>{
 const next=!!window.PlayStore?.owned();
 if(premium!==next){
  premium=next;
  if(!premium&&skin===19){skin=0;selectSkin()}
  if(positionOf(resume)<0)resume=0;
  syncUnlocks();
  if(view==='home')goHome();
  if(view==='map'||view==='skins')panel(view);
  if(view==='code')codeMode.refreshAccess();
  if(view==='game'&&!arcade&&positionOf(level)<0)goHome();
 }
 if(view==='premium')offer();
};
