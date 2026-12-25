/* Interface et contenu du catalogue URHC. */
const $=(s,root=document)=>root.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fold=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const page=document.body.dataset.page, main=$("#main");
const groups=["Cantique","Folklore","Chorale","Chorale d’animation","Chorale polyphonique","Zinli","Toba","Gota","Massé","Masségohoun","Musique","Fanfare"];
const rhythms=["Zinli","Zéni","Toba","Gota","Massé","Masségohoun","Cenkoumen","Cantique"];
const base=window.URHC_CATALOG||[];
const baseById=new Map(base.map(r=>[r.id,r]));
const playbackChannel=typeof BroadcastChannel!=="undefined"?new BroadcastChannel("urhc-playback"):null;
function announcePlayback(source){
  document.dispatchEvent(new CustomEvent("urhc-play-start",{detail:{source}}));
  playbackChannel?.postMessage({type:"start"});
}
const localKey="urhc-editorial-v2";
function loadLocal(){try{return JSON.parse(localStorage.getItem(localKey))||{media:{},pages:{},settings:{}};}catch{return {media:{},pages:{},settings:{}};}}
let local=loadLocal(), remote={media:{},pages:{},settings:{}}, user=null, localMode=false, toastTimer;
function toast(t){$("#toast").textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").textContent="",4000);}
function allMedia(){
  return base.map(r=>({...r,...(remote.media[r.id]||{}),...(local.media[r.id]||{})}))
    .concat(Object.values({...remote.media,...local.media}).filter(r=>!baseById.has(r.id)))
    .filter(r=>!r.hidden);
}
function mediaById(id){return {...(base.find(r=>r.id===id)||{}),...(remote.media[id]||{}),...(local.media[id]||{})};}
const sermonCategories=["predications","enseignements bibliques","evangelisation"];
const isMusic=r=>["chants","louange","adoration","chorales","folklore","musique"].includes(fold(r.category))||
  (!sermonCategories.includes(fold(r.category))&&groups.some(g=>fold(g)===fold(r.group)));
const isSermon=r=>!isMusic(r)&&(sermonCategories.includes(fold(r.category))||/\b(predication|predications|sermon|enseignement biblique|enseignements bibliques)\b/.test(fold(r.title)));
const canEmbed=r=>{
  if(!/^[\w-]{11}$/.test(r.id||"")||isMusic(r))return false;
  const category=fold(r.category), title=fold(r.title);
  const musical=/\b(chant|chants|cantique|cantiques|chorale|louange|adoration|folklore|zinli|zen[i]i?|toba|gota|masse|massegohoun|fanfare|musique|gospel|cover|remix)\b/.test(title);
  const documentary=/\b(documentaire|interview|conference|seminaire|formation|temoignage|predication|sermon|enseignement biblique|journal|actualites|magazine)\b/.test(title);
  return !musical&&(["predications","enseignements bibliques","conferences","seminaires","formations","interviews","temoignages","evangelisation","conventions"].includes(category)||isSermon(r)||documentary);
};
const originalFileUrl=v=>typeof v==="string"&&(/^https:\/\/res\.cloudinary\.com\//.test(v)||(/^assets\//.test(v)&&!v.includes("..")));
const ownedUrl=r=>originalFileUrl(r.originalUrl)?r.originalUrl:originalFileUrl(r.url)?r.url:"";
const match=(r,q)=>{
  const text=fold([r.title,r.category,r.group,r.rhythm,r.channel,r.year,r.parish,r.region,r.speaker,r.id,r.description].join(" "));
  return fold(q).split(/\s+/).filter(Boolean).every(word=>text.includes(word));
};
function mediaById(id){
  return {...(baseById.get(id)||{}),...(remote.media[id]||{}),...(local.media[id]||{})};
}
const titleFor={index:"Accueil",tv:"URHC TV",music:"URHC Music",predications:"Prédications",bibliotheque:"Bibliothèque",actualites:"Actualités",evenements:"Événements",histoire:"Histoire et patrimoine",paroisses:"Régions et paroisses",parcours:"Parcours spirituel",communaute:"Communauté",solidarite:"Solidarité",dons:"Soutenir l’œuvre",contact:"Contact",connexion:"Connexion",profil:"Mon profil",programmation:"Programmation TV"};
Object.assign(titleFor,{vision:"Vision et mission",confession:"Confession de foi",direction:"Direction pastorale",ministeres:"Ministères",temoignages:"Témoignages",agenda:"Rencontres hebdomadaires",ressources:"Ressources bibliques"});
function heading(k,t,d){return '<header class="page-heading"><div class="kicker">'+esc(k)+'</div><h1>'+esc(t)+'</h1><p>'+esc(d)+'</p></header>';}
function section(t,href,label,body){return '<section class="section"><div class="section-head"><h2>'+esc(t)+'</h2>'+(href?'<a href="'+esc(href)+'">'+esc(label)+' →</a>':'')+'</div>'+body+'</section>';}
function empty(t){return '<div class="empty">'+esc(t)+'</div>';}
function thumb(r){return /^https:\/\/(i\.ytimg\.com|res\.cloudinary\.com)\//.test(r.thumbnail||"") ? r.thumbnail : "";}
function cover(r){const u=thumb(r);return '<span class="cover"><span class="fallback">✝</span>'+(u?'<img loading="lazy" src="'+esc(u)+'" alt="" data-thumb>':'')+'<span class="play">▶</span></span>';}
document.addEventListener("error",e=>{if(e.target.matches?.("[data-thumb]"))e.target.remove();},true);
function likes(){try{return JSON.parse(localStorage.getItem("urhc-likes-v2"))||[];}catch{return [];}}
function card(r){
  const href="media.html?id="+encodeURIComponent(r.id);
  return '<article class="media-card"><a href="'+href+'" data-open-media="'+esc(r.id)+'" aria-label="Regarder '+esc(r.title)+'">'+cover(r)+'</a><div class="card-body"><div class="meta">'+esc(r.group||r.category||"Média")+' · '+esc(r.year||"Archive")+'</div><h3><a href="'+href+'" data-open-media="'+esc(r.id)+'">'+esc(r.title)+'</a></h3><p class="muted">'+esc(r.channel||r.speaker||"URHC Connect")+'</p><div class="card-foot"><span class="muted">'+esc(r.views!==""&&r.views!=null?Number(r.views).toLocaleString("fr-FR")+" vues YT":"")+'</span><button class="mini" data-like="'+esc(r.id)+'" aria-pressed="'+likes().includes(r.id)+'">'+(likes().includes(r.id)?"♥":"♡")+'</button></div></div></article>';
}
function grid(list){return list.length?'<div class="media-grid">'+list.map(card).join("")+'</div>':empty("Aucun résultat pour ces critères.");}
function link(h,t,primary=false){return '<a class="btn '+(primary?"primary":"")+'" href="'+esc(h)+'">'+esc(t)+'</a>';}
function featured(){
  const list=allMedia();return list.find(r=>r.category==="Prédications"&&thumb(r))||list[0];
}
function home(){
  const f=featured(),list=allMedia(), music=list.filter(isMusic), sermons=list.filter(isSermon);
  const branding={...remote.settings,...local.settings};
  const feature=f?'<a class="hero-feature" href="media.html?id='+encodeURIComponent(f.id)+'"><img data-thumb src="'+esc(thumb(f))+'" alt=""><div class="feature-caption"><span class="feature-badge">▶ À découvrir</span><h3>'+esc(f.title)+'</h3><p class="muted">'+esc(f.channel)+'</p></div></a>':'';
  const inst=window.URHC_INSTITUTION;
  main.innerHTML='<section class="hero"><div class="hero-copy"><div class="kicker">Église évangélique · Bénin</div><h1>'+esc(branding.heroTitle||"Une foi vivante.")+'</h1><p>'+esc(branding.heroText||"Bienvenue à l’Église Évangélique Union Renaissance d’Hommes en Christ. Une communauté consacrée à l’enseignement des Écritures, à la fraternité et au service.")+'</p><div class="actions">'+link("histoire.html","Découvrir notre Église",true)+link("predications.html","Écouter les prédications")+'</div></div>'+feature+'</section>'+
    section("Rencontres de la semaine","agenda.html","Voir les rencontres",meetingCards())+
    section("Dernières vidéos du catalogue","bibliotheque.html","Toute la bibliothèque",grid(list.slice(0,8)))+
    section("Chants et adorations","music.html","URHC Music",grid(music.slice(0,4)))+
    section("Prédications et enseignements","predications.html","Toutes les prédications",grid(sermons.slice(0,4)))+
    section("Nos fondements","vision.html","Vision et mission",tiles(inst.pillars.map(([t,d])=>[t,"vision.html",d])))+
    section("Explorer la communauté","", "",tiles([["Histoire et patrimoine","histoire.html","Une œuvre fondée en 1973 au Bénin."],["Nos ministères","ministeres.html","Formation, louange et service."],["Solidarité","solidarite.html","La vision des actions sociales."]]))+
    section("URHC TV","tv.html","Découvrir la chaîne",'<div class="panel"><div class="kicker">Diffusion</div><h2>La télévision de la communauté</h2><p>Retrouvez la programmation, le direct configuré et les archives audiovisuelles.</p>'+link("tv.html","Ouvrir URHC TV",true)+'</div>');
}
function tiles(items){return '<div class="panel-grid">'+items.map(([t,h,d])=>'<article class="panel"><div class="meta">URHC Connect</div><h2>'+esc(t)+'</h2><p>'+esc(d)+'</p>'+link(h,"Découvrir →")+'</article>').join("")+'</div>';}
function opt(items,placeholder){return '<option value="">'+esc(placeholder)+'</option>'+items.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("");}
function unique(list,key){return [...new Set(list.map(r=>r[key]).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),"fr"));}
function browse(){
  let list=allMedia();
  if(page==="music")list=list.filter(isMusic);
  const sermonScope=page==="predications";
  const desc={music:"Chants, chorales, rythmes et adorations. Explorez par groupe ou par tradition.",predications:"Retrouvez les enseignements par thème, année et intervenant.",bibliotheque:"Explorez l’ensemble du recensement audiovisuel et affinez votre recherche."}[page];
  main.innerHTML=heading("Médiathèque",titleFor[page],desc)+
    (sermonScope?'<div class="scope-note"><span>Sans recherche, les prédications repérées sont affichées. Une recherche examine tout le catalogue.</span><button id="scope-all">Afficher tout le catalogue</button></div>':"")+
    (page==="bibliotheque"?'<div class="scope-note"><span>Catalogue complet · '+list.length.toLocaleString("fr-FR")+' fiches visibles</span></div>':"")+
    (page==="music"?'<div class="chips" id="chips"><button class="chip active" data-group="">Tous les groupes</button>'+groups.map(g=>'<button class="chip" data-group="'+esc(g)+'">'+esc(g)+'</button>').join("")+'</div>':"")+
    '<div class="filters"><label class="search">Recherche<input id="query" placeholder="Titre, chaîne, thème…"></label>'+
    [["category","Catégorie",unique(list,"category")],["group","Groupe",unique(list,"group")],["rhythm","Rythme",rhythms],["year","Année",unique(list,"year").reverse()],["region","Région",unique(list,"region")],["parish","Paroisse",unique(list,"parish")],["speaker","Intervenant",unique(list,"speaker")],["language","Langue",unique(list,"language")]].map(([k,t,values])=>'<label>'+t+'<select data-filter="'+k+'">'+opt(values,"Tous · "+t)+'</select></label>').join("")+
    '<label>Trier<select id="sort"><option value="date">Date récente</option><option value="views">Vues YouTube</option><option value="title">Titre A–Z</option></select></label></div>'+
    '<div class="section-head"><h2>Catalogue</h2><span id="result-count" class="meta"></span></div><div id="results"></div><div id="pager" class="pager"></div>';
  let group="",index=0,showAll=new URLSearchParams(location.search).get("scope")==="all";const size=24;
  function render(){
    const q=$("#query").value, filters=[...document.querySelectorAll("[data-filter]")];
    const found=list.filter(r=>(!sermonScope||showAll||q.trim()||isSermon(r))&&match(r,q)&&(!group||fold(r.group)===fold(group)||fold(r.category)===fold(group))&&filters.every(el=>!el.value||fold(r[el.dataset.filter])===fold(el.value)));
    const sort=$("#sort").value;
    found.sort((a,b)=>sort==="title"?a.title.localeCompare(b.title,"fr"):sort==="views"?Number(b.views||0)-Number(a.views||0):String(b.published||b.year||"").localeCompare(String(a.published||a.year||"")));
    window.urhcPlaybackQueue=found.map(r=>r.id);
    index=Math.min(index,Math.max(0,Math.ceil(found.length/size)-1));
    $("#result-count").textContent=found.length.toLocaleString("fr-FR")+" média(s)";
    $("#results").innerHTML=grid(found.slice(index*size,(index+1)*size));
    $("#pager").innerHTML=found.length>size?'<button id="prev" '+(index===0?"disabled":"")+'>← Précédent</button><span>Page '+(index+1)+' / '+Math.ceil(found.length/size)+'</span><button id="next" '+((index+1)*size>=found.length?"disabled":"")+'>Suivant →</button>':"";
    if($("#prev")){$("#prev").onclick=()=>{index--;render();$("#results").scrollIntoView({block:"start"});};$("#next").onclick=()=>{index++;render();$("#results").scrollIntoView({block:"start"});};}
  }
  $("#query").oninput=()=>{index=0;render();};
  if($("#scope-all")){
    $("#scope-all").textContent=showAll?"Revenir aux prédications":"Afficher tout le catalogue";
    $("#scope-all").onclick=()=>{showAll=!showAll;index=0;$("#query").value="";document.querySelectorAll("[data-filter]").forEach(el=>el.value="");$("#scope-all").textContent=showAll?"Revenir aux prédications":"Afficher tout le catalogue";render();};
  }
  $("#sort").onchange=()=>{index=0;render();};
  document.querySelectorAll("[data-filter]").forEach(el=>el.onchange=()=>{index=0;render();});
  if($("#chips"))$("#chips").onclick=e=>{const b=e.target.closest("[data-group]");if(!b)return;group=b.dataset.group;index=0;$("#chips").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));render();};
  render();
}

let sharedDialog=null, sharedQueue=[], sharedIndex=0, sharedId="";
function stopSharedPlayer(){
  if(!sharedDialog)return;
  const stage=$("#shared-stage",sharedDialog);
  if(stage)stage.replaceChildren();
}
function closeSharedPlayer(useHistory=true){
  if(!sharedDialog?.open)return;
  stopSharedPlayer();sharedDialog.close();sharedId="";
  if(useHistory){
    if(history.state?.urhcPlayer)history.back();
    else{const u=new URL(location.href);u.searchParams.delete("watch");history.replaceState(history.state,"",u);}
  }
}
function ensureSharedDialog(){
  if(sharedDialog)return sharedDialog;
  const d=document.createElement("dialog");d.className="theater";d.setAttribute("aria-label","Lecteur multimédia");
  d.innerHTML='<div class="theater-head"><span class="meta">Lecteur URHC</span><button id="shared-close" aria-label="Fermer le lecteur">✕ Fermer</button></div>'+
    '<h2 id="shared-title"></h2><p class="muted" id="shared-meta"></p><div id="shared-stage" class="shared-stage"></div>'+
    '<div class="theater-controls"><button id="shared-prev">← Précédent</button><span id="shared-position" class="muted"></span><button id="shared-next">Suivant →</button></div>'+
    '<div class="actions" id="shared-actions"></div>';
  document.body.append(d);sharedDialog=d;
  $("#shared-close",d).onclick=()=>closeSharedPlayer();
  $("#shared-prev",d).onclick=()=>moveShared(-1);
  $("#shared-next",d).onclick=()=>moveShared(1);
  d.addEventListener("cancel",e=>{e.preventDefault();closeSharedPlayer();});
  d.addEventListener("click",e=>{if(e.target===d)closeSharedPlayer();});
  return d;
}
function moveShared(delta){
  if(!sharedQueue.length)return;
  sharedIndex=(sharedIndex+delta+sharedQueue.length)%sharedQueue.length;
  openSharedPlayer(sharedQueue[sharedIndex],sharedQueue,"replace");
}
function openSharedPlayer(id,queue=[],mode="push"){
  const r=mediaById(id);if(!r.id||r.hidden){toast("Média indisponible.");return;}
  const d=ensureSharedDialog(), wasOpen=d.open;
  stopSharedPlayer();
  announcePlayback("shared");
  if(welcomeAudio)welcomeAudio.pause();
  sharedQueue=[...new Set(queue.length?queue:[id,...allMedia().map(x=>x.id)])].filter(x=>{
    const m=mediaById(x);return m.id&&!m.hidden&&(x===id||canEmbed(m)||Boolean(ownedUrl(m)));
  });
  if(!sharedQueue.includes(id))sharedQueue.unshift(id);
  sharedIndex=sharedQueue.indexOf(id);sharedId=id;
  $("#shared-title",d).textContent=r.title;
  $("#shared-meta",d).textContent=[r.category,r.channel,r.year].filter(Boolean).join(" · ");
  $("#shared-position",d).textContent=(sharedIndex+1)+" / "+sharedQueue.length;
  $("#shared-prev",d).disabled=sharedQueue.length<2;$("#shared-next",d).disabled=sharedQueue.length<2;
  const stage=$("#shared-stage",d), own=ownedUrl(r);
  if(own){
    const el=document.createElement(/\.(mp3|wav|m4a|ogg)(\?|$)/i.test(own)?"audio":"video");
    el.controls=true;el.autoplay=true;el.playsInline=true;el.src=own;stage.append(el);
    el.play().catch(()=>{});
  }else if(canEmbed(r)){
    const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+r.id+"?autoplay=1"+(mode==="restore"?"&mute=1":"");
    frame.title=r.title;frame.allow="autoplay; encrypted-media; picture-in-picture";frame.allowFullscreen=true;stage.append(frame);
  }else{
    stage.innerHTML='<div class="panel"><p>La lecture intégrée de cette fiche nécessite un fichier original autorisé.</p></div>';
  }
  const original=/^[\w-]{11}$/.test(r.id)?"https://www.youtube.com/watch?v="+r.id:"";
  $("#shared-actions",d).innerHTML=(own?'<button id="shared-download">↓ Télécharger le fichier fourni</button>':"")+
    '<a class="btn" href="media.html?id='+encodeURIComponent(id)+'">Fiche détaillée</a>'+
    (original?'<a class="btn" href="'+original+'" target="_blank" rel="noopener">Source YouTube ↗</a>':"");
  if(own)$("#shared-download",d).onclick=()=>downloadOriginal(own,r.title);
  if(!wasOpen)d.showModal();
  const url=new URL(location.href);url.searchParams.set("watch",id);
  if(mode==="push"&&!wasOpen)history.pushState({urhcPlayer:true},"",url);
  else if(mode!=="restore")history.replaceState(history.state,"",url);
}
async function downloadOriginal(url,title){
  try{
    const response=await fetch(url);if(!response.ok)throw Error("Téléchargement indisponible.");
    const objectURL=URL.createObjectURL(await response.blob()),a=document.createElement("a");
    a.href=objectURL;a.download=(title||"media").replace(/[\\/:*?"<>|]/g,"_")+(url.match(/\.([a-z0-9]+)(?:\?|$)/i)?.[0]?.split("?")[0]||"");
    a.click();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);
  }catch(e){toast(e.message);}
}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-open-media]");if(!a||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();const id=a.dataset.openMedia;
  const nearby=[...new Set([...(a.closest(".media-grid")||document).querySelectorAll("[data-open-media]")].map(x=>x.dataset.openMedia))];
  const queue=window.urhcPlaybackQueue?.includes(id)?window.urhcPlaybackQueue:nearby;
  openSharedPlayer(id,queue);
});
window.addEventListener("popstate",()=>{
  const id=new URLSearchParams(location.search).get("watch");
  if(id)openSharedPlayer(id,sharedQueue,"restore");else closeSharedPlayer(false);
});
window.addEventListener("pagehide",()=>{stopSharedPlayer();if(disposeTV)disposeTV();if(welcomeAudio)welcomeAudio.pause();});
window.addEventListener("pageshow",e=>{
  if(!e.persisted)return;
  if(page==="tv")television();
  const id=new URLSearchParams(location.search).get("watch");
  if(id)openSharedPlayer(id,sharedQueue,"restore");
});
document.addEventListener("urhc-play-start",e=>{
  if(e.detail.source==="tv"&&sharedDialog?.open)closeSharedPlayer(false);
});
if(playbackChannel)playbackChannel.onmessage=e=>{
  if(e.data?.type!=="start")return;
  if(sharedDialog?.open){
    closeSharedPlayer(false);
    const u=new URL(location.href);u.searchParams.delete("watch");history.replaceState(history.state,"",u);
  }
  document.dispatchEvent(new CustomEvent("urhc-play-start",{detail:{source:"other-tab"}}));
  if(welcomeAudio)welcomeAudio.pause();
};
function mediaPage(){
  const id=new URLSearchParams(location.search).get("id"), r=mediaById(id);
  if(!r.id||r.hidden){main.innerHTML=heading("Bibliothèque","Média indisponible","Cette fiche a été retirée.")+link("bibliotheque.html","Retour à la bibliothèque");return;}
  const yt=/^[\w-]{11}$/.test(r.id), own=Boolean(ownedUrl(r));
  const url=ownedUrl(r)||(yt?"https://www.youtube.com/watch?v="+r.id:r.url||"");
  main.innerHTML=heading(r.category||"Média",r.title,[r.group,r.year,r.channel].filter(Boolean).join(" · "))+
    '<div class="detail-layout"><div><div class="detail-cover" id="viewer">'+cover(r)+'</div><div class="actions" style="margin:15px 0">'+
    ((canEmbed(r)||own)?'<button class="primary" id="watch">▶ Lire le média</button>':"")+
    (own?'<button id="download-original">↓ Télécharger le fichier fourni</button>':"")+
    (url?'<a class="btn" href="'+esc(url)+'" target="_blank" rel="noopener">Ouvrir le lecteur d’origine ↗</a>':"")+
    '<button id="share">Partager</button><button data-like="'+esc(r.id)+'">♡ J’aime</button></div>'+
    '<div class="panel"><h2>À propos du média</h2><p>'+esc(r.description||"Aucune description complémentaire.")+'</p></div></div>'+
    '<aside class="panel"><h2>Informations</h2>'+[["Catégorie",r.category],["Groupe",r.group],["Rythme",r.rhythm],["Année",r.year],["Paroisse",r.parish],["Région",r.region],["Intervenant",r.speaker],["Langue",r.language],["Chaîne",r.channel]].filter(x=>x[1]).map(x=>'<p><span class="meta">'+esc(x[0])+'</span><br>'+esc(x[1])+'</p>').join("")+'</aside></div>'+
    section("Autres médias","bibliotheque.html","Bibliothèque",'<div id="related"></div>');
  $("#related").innerHTML=grid(allMedia().filter(x=>x.id!==r.id&&(x.category===r.category||x.group&&x.group===r.group)).slice(0,4));
  if($("#watch"))$("#watch").onclick=()=>{
    openSharedPlayer(r.id,[r.id,...allMedia().filter(x=>x.id!==r.id&&x.category===r.category).map(x=>x.id)]);
  };
  if($("#watch")&&new URLSearchParams(location.search).get("play")==="1")$("#watch").click();
  if($("#download-original"))$("#download-original").onclick=async()=>{
    const button=$("#download-original");button.disabled=true;
    try{const response=await fetch(url);if(!response.ok)throw Error("Téléchargement indisponible.");
      const blob=await response.blob(), objectURL=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=objectURL;a.download=(r.title||"media").replace(/[\\/:*?"<>|]/g,"_")+(url.match(/\.([a-z0-9]+)(?:\?|$)/i)?.[0]?.split("?")[0]||"");
      a.click();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);
    }catch(e){toast(e.message);}finally{button.disabled=false;}
  };
  $("#share").onclick=()=>shareLink(location.href);
}
async function shareLink(url){
  try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);toast("Lien copié.");}}
  catch(e){if(e.name!=="AbortError")toast("Partage indisponible.");}
}
let disposeTV;
function television(){
  if(disposeTV)disposeTV();
  const list=allMedia(), settings={...remote.settings,...local.settings}, live=settings.live||"";
  const playable=r=>canEmbed(r)||Boolean(ownedUrl(r));
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const sermons=shuffle(list.filter(r=>isSermon(r)&&playable(r))), music=shuffle(list.filter(r=>isMusic(r)&&playable(r)));
  const mixed=[];for(let i=0;i<Math.max(sermons.length,music.length);i++){
    if(sermons[i])mixed.push(sermons[i]);if(music[i]&&!mixed.includes(music[i]))mixed.push(music[i]);
  }
  const configured=(settings.programs||[]).map(mediaById).filter(r=>r.id&&!r.hidden);
  const selected=configured.filter(playable), programs=selected.length?selected:mixed;
  let index=0;
  main.innerHTML=heading("Diffusion","URHC TV","Direct de la chaîne et programmation de découverte.")+
    '<div class="detail-layout"><div><div class="detail-cover tv-screen" id="tv-screen"></div><div class="actions" style="margin:12px 0"><button class="primary" id="tv-start">▶ Reprendre</button><button id="tv-sound">Activer le son</button><button id="tv-next">Programme suivant →</button><button id="tv-pause">Arrêter</button>'+
    (live?link(live,"Ouvrir le direct ↗",true):"")+'</div></div><aside class="panel"><div class="meta">À l’antenne</div><h2 id="tv-title"></h2><p id="tv-clock"></p>'+
    '<p class="muted" id="tv-status" role="status">Démarrage automatique sans son…</p></aside></div>'+
    section("Grille des programmes","programmation.html","Toute la programmation",'<div id="tv-grid"></div>');
  function show(){
    const r=programs[index%programs.length];if(!r){$("#tv-screen").innerHTML=empty("Aucun programme.");return;}
    $("#tv-screen").innerHTML='<a href="media.html?id='+encodeURIComponent(r.id)+'">'+cover(r)+'</a>';
    $("#tv-title").textContent=r.title;
  }
  $("#tv-grid").innerHTML=grid((configured.length?configured:list.filter(r=>isSermon(r)||isMusic(r))).slice(0,12));show();
  let playing=false, player=null, nativeVideo=null, muted=true, generation=0, failures=0;
  function stopPlayer(){generation++;if(player?.destroy)player.destroy();player=null;if(nativeVideo){nativeVideo.pause();nativeVideo.remove();nativeVideo=null;}}
  function failed(){
    if(!playing)return;
    failures++;
    if(failures>=Math.min(5,programs.length)){playing=false;stopPlayer();show();$("#tv-status").textContent="Lecture indisponible. Vérifiez la connexion ou réessayez.";return;}
    index++;show();playCurrent();
  }
  function playCurrent(){
    announcePlayback("tv");
    stopPlayer();
    const current=generation;
    const r=programs[index%programs.length];if(!r){$("#tv-status").textContent="Aucun programme lisible configuré.";return;}
    $("#tv-title").textContent=r.title;
    $("#tv-status").textContent="Chargement du programme…";
    const cloud=Boolean(ownedUrl(r));
    if(cloud){
      const video=document.createElement("video");nativeVideo=video;video.controls=true;video.autoplay=true;video.playsInline=true;video.muted=muted;video.src=ownedUrl(r);
      $("#tv-screen").replaceChildren(video);video.onended=advance;video.onerror=failed;
      video.onplaying=()=>{failures=0;$("#tv-status").textContent=muted?"Diffusion en cours · sans son":"Diffusion en cours";};
      video.play().catch(()=>{$("#tv-status").textContent="Appuyez sur Reprendre pour lancer la lecture.";});return;
    }
    if(canEmbed(r)){
      const slot=document.createElement("div");slot.id="youtube-tv-player";$("#tv-screen").replaceChildren(slot);
      youtubeAPI().then(YT=>{
        if(!playing||current!==generation||!document.getElementById("youtube-tv-player"))return;
        player=new YT.Player("youtube-tv-player",{width:"100%",height:"100%",videoId:r.id,playerVars:{autoplay:1,mute:1,playsinline:1},events:{
          onReady:e=>{if(current!==generation)return;if(muted)e.target.mute();else e.target.unMute();e.target.playVideo();},
          onStateChange:e=>{if(current!==generation)return;if(e.data===YT.PlayerState.PLAYING){failures=0;$("#tv-status").textContent=muted?"Diffusion en cours · sans son":"Diffusion en cours";}if(e.data===YT.PlayerState.ENDED&&playing)advance();},
          onAutoplayBlocked:()=>{$("#tv-status").textContent="Lecture bloquée par le navigateur. Appuyez sur Reprendre.";},
          onError:()=>{if(current===generation)failed();}
        }});
      }).catch(()=>{if(current===generation)failed();});
    }else{
      playing=false;$("#tv-screen").innerHTML='<div class="panel"><p>Ce média s’ouvre dans son lecteur d’origine.</p>'+link("media.html?id="+encodeURIComponent(r.id),"Ouvrir la fiche")+'</div>';
    }
  }
  function advance(){index++;show();if(playing)playCurrent();}
  $("#tv-start").onclick=()=>{failures=0;playing=true;if(player?.playVideo)player.playVideo();else if(nativeVideo)nativeVideo.play().catch(()=>{});else playCurrent();};
  $("#tv-sound").onclick=()=>{
    muted=!muted;if(player?.mute){if(muted)player.mute();else player.unMute();}if(nativeVideo)nativeVideo.muted=muted;
    $("#tv-sound").textContent=muted?"Activer le son":"Couper le son";
  };
  $("#tv-next").onclick=()=>{stopPlayer();advance();};
  $("#tv-pause").onclick=()=>{playing=false;stopPlayer();show();$("#tv-status").textContent="Diffusion arrêtée.";};
  const clock=()=>$("#tv-clock").textContent=new Date().toLocaleString("fr-FR");clock();const clockTimer=setInterval(clock,1000);
  const otherPlayer=e=>{if(e.detail.source!=="tv"&&playing){playing=false;stopPlayer();show();$("#tv-status").textContent="TV arrêtée pendant la lecture de l’autre média."; }};
  document.addEventListener("urhc-play-start",otherPlayer);
  disposeTV=()=>{playing=false;stopPlayer();clearInterval(clockTimer);document.removeEventListener("urhc-play-start",otherPlayer);};
  if(programs.length){playing=true;playCurrent();}else $("#tv-status").textContent="Aucun programme lisible configuré.";
}
let youtubeReady;
function youtubeAPI(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(!youtubeReady)youtubeReady=new Promise((resolve,reject)=>{
    const script=document.createElement("script");script.src="https://www.youtube.com/iframe_api";
    const timeout=setTimeout(()=>{script.remove();reject(Error("Lecteur indisponible."));},15000);
    window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve(window.YT);};
    script.onerror=()=>{clearTimeout(timeout);reject(Error("Lecteur indisponible."));};document.head.append(script);
  }).catch(e=>{youtubeReady=null;throw e;});
  return youtubeReady;
}
function schedule(){
  main.innerHTML=heading("URHC TV","Programmation","Parcourez les programmes disponibles dans la bibliothèque.")+grid(allMedia().filter(r=>isSermon(r)||isMusic(r)).slice(0,24))+section("Télévision","tv.html","Retour à URHC TV","");
}
const infoPages={
  actualites:["Actualités","Les nouvelles et les communiqués de l’Église.","Archives audiovisuelles",r=>["interviews","temoignages","cultes"].includes(fold(r.category))],
  evenements:["Événements","Conventions, croisades, conférences et rencontres.","Archives des événements",r=>["conventions","conferences","seminaires","croisades","formations"].includes(fold(r.category))],
  histoire:["Histoire et patrimoine","Les origines, les responsables et la mémoire de l’Église.","Archives et témoignages",r=>["archives","temoignages","interviews"].includes(fold(r.category))],
  paroisses:["Régions et paroisses","Explorez les communautés et leurs ressources.","Communautés en images",r=>Boolean(r.parish||r.region)],
  solidarite:["URHC Solidarité","Vision des actions sociales, du soutien scolaire et de la future fondation.","Témoignages et activités",r=>["temoignages","cultes"].includes(fold(r.category))],
  dons:["Soutenir l’œuvre","Découvrez les projets de soutien de l’Église et de la plateforme.","Projets et informations",()=>false],
  contact:["Contact","Retrouvez les coordonnées et les informations de contact de l’Église.","Informations officielles",()=>false]
};
const inst=window.URHC_INSTITUTION;
function meetingCards(){
  return '<div class="meeting-grid">'+entries("agenda").map(p=>'<article class="panel meeting"><div class="meta">'+esc(p.tag)+'</div><strong>'+esc(p.time)+'</strong><h3>'+esc(p.title)+'</h3></article>').join("")+'</div>';
}
function institutionPage(){
  if(page==="agenda"){
    main.innerHTML=heading("Vie d’Église","Rencontres hebdomadaires","Les horaires communiqués pour les rencontres régulières.")+meetingCards()+section("Événements","evenements.html","Calendrier",grid(allMedia().filter(infoPages.evenements[3]).slice(0,8)))+section("Préparer une visite","contact.html","Contacter le secrétariat",link("contact.html","Informations pratiques"));
    return;
  }
  if(page==="ministeres"){
    const data=entries("ministeres");
    main.innerHTML=heading("Service et vocation","Nos ministères","Découvrez les départements de formation, de fraternité et de service.")+
      '<div class="panel-grid">'+data.map(p=>'<article class="panel stack"><div class="meta">'+esc(p.tag||"Ministère")+'</div><h2>'+esc(p.title)+'</h2><p>'+esc(p.body)+'</p><p class="muted">'+esc(p.time||"")+'</p>'+link("communaute.html?type=Engagement%20e-Talents","Participer")+'</article>').join("")+'</div>'+
      section("Mettre ses talents au service","","",'<div class="panel"><h2>e-Talents URHC</h2><p>Découvrez le portail des dons et compétences au service de l’Église.</p>'+link("https://e-talents.eeurhc.org","Accéder à e-Talents ↗",true)+'</div>');
    return;
  }
  if(page==="temoignages"){
    main.innerHTML=heading("Communauté","Témoignages de foi","Récits de fraternité, de transformation et d’engagement.")+
      section("Thèmes","","",'<div class="chips">'+["Foi","Famille","Jeunesse","Compassion","Prière"].map(t=>'<a class="chip" href="communaute.html?type=Témoignage&theme='+encodeURIComponent(t)+'">'+esc(t)+'</a>').join("")+'</div>')+
      section("Témoignages publiés","","",renderEntries("temoignages"))+
      section("Partager un témoignage","","",link("communaute.html?type=Témoignage","Soumettre un témoignage",true));
    return;
  }
  const data=entries(page);
  const defaults=page==="vision"?inst.pillars.map(([title,body])=>({title,body})):page==="direction"?[]:[];
  const list=data;
  main.innerHTML=heading("L’Église",titleFor[page],page==="vision"?"Vision, mission et fondements doctrinaux de l’URHC.":"La direction pastorale et le service de l’Église.")+
    section(page==="vision"?"Nos trois piliers":"Direction pastorale","","",list.length?'<div class="panel-grid">'+list.map(p=>'<article class="panel"><h2>'+esc(p.title)+'</h2><p>'+esc(p.body)+'</p></article>').join("")+'</div>':empty("Les noms et fonctions de la direction seront renseignés par les responsables."))+
    (page==="vision"?section("Confession de foi","","",entries("confession").map(p=>'<details class="panel"><summary>'+esc(p.title)+'</summary><p>'+esc(p.body)+'</p></details>').join("")):
      section("Gouvernance fraternelle","","",'<div class="panel"><p>Selon les informations communiquées, un collège pastoral d’anciens et de diacres accompagne les décisions de l’Église dans un esprit de prière et de collégialité.</p>'+link("contact.html","Contacter le secrétariat")+'</div>'));
}
function infoPage(){
  const [title,desc,label,predicate]=infoPages[page], items=entries(page);
  const content=items.length?'<div class="panel-grid">'+items.map(e=>'<article class="panel"><div class="meta">'+esc(e.date||title)+'</div><h2>'+esc(e.title)+'</h2><p>'+esc(e.body)+'</p></article>').join("")+'</div>':empty("Les informations de cette rubrique seront ajoutées par les responsables.");
  const related=allMedia().filter(predicate);
  main.innerHTML=heading("Vie de l’Église",title,desc)+section(label,"","",content)+
    (related.length?section("Médias associés","bibliotheque.html","Explorer le catalogue",grid(related.slice(0,8))):"")+
    (page==="solidarite"?section("Participer","communaute.html","Espace communauté",link("communaute.html","Proposer une contribution")):"")+
    (page==="dons"?'<div class="panel"><h2>Contributions</h2><p>Les paiements en ligne seront disponibles après activation par les responsables.</p>'+link("contact.html","Contacter les responsables")+'</div>':"");
}
function journey(){
  const themes=["Espérance","Prière","Foi","Paix","Adoration","Pardon","Confiance"];
  main.innerHTML=heading("Écoute","Parcours spirituel","Choisissez un thème et retrouvez les ressources du catalogue.")+
    '<div class="panel stack"><label>Thème libre<input id="theme" placeholder="Votre thème"></label><div class="chips">'+themes.map(t=>'<button class="chip" data-theme="'+esc(t)+'">'+esc(t)+'</button>').join("")+'</div>'+
    '<label>Durée du parcours<select id="days"><option>3</option><option>7</option><option>14</option></select></label><button class="primary" id="journey-find">Composer le parcours</button></div><div class="section" id="journey-results"></div>';
  document.querySelectorAll("[data-theme]").forEach(b=>b.onclick=()=>$("#theme").value=b.dataset.theme);
  $("#journey-find").onclick=()=>{
    const q=$("#theme").value.trim(), days=Number($("#days").value), found=q?allMedia().filter(r=>match(r,q)).slice(0,days):[];
    $("#journey-results").innerHTML=found.length?found.map((r,i)=>section("Jour "+(i+1),"","",grid([r]))).join(""):empty("Aucun média trouvé pour ce thème.");
  };
}
function resources(){
  const chapters=window.URHC_BOOKS.flatMap(([book,count])=>Array.from({length:count},(_,i)=>book+" "+(i+1)));
  const themes=["Toutes les séries","Foi et grâce","Prière","Discipulat","Sanctification","Foyer chrétien"];
  const keywords=["","foi","priere","disciple","sanctification","foyer"];
  main.innerHTML=heading("Ressources","Ressources bibliques","Séries d’enseignement et plan de lecture des Écritures.")+
    section("Séries d’enseignements","","",'<div class="chips">'+themes.map((t,i)=>'<button class="chip '+(i===0?"active":"")+'" data-theme-index="'+i+'">'+esc(t)+'</button>').join("")+'</div><div id="series" class="section"></div>')+
    section("Plan de lecture biblique","","",'<div class="panel stack"><label>Rythme<select id="reading-mode"><option value="year">Sur une année</option><option value="two">Deux chapitres par jour</option></select></label>'+
    '<label>Jour<input id="reading-day" type="number" min="1" value="1"></label><div class="panel" id="reading-text"></div>'+
    '<div class="actions"><button id="reading-prev">←</button><button id="reading-done">Marquer comme lu</button><button id="reading-next">→</button></div></div>');
  function series(i){
    const list=allMedia().filter(r=>isSermon(r)&&(!keywords[i]||fold(r.title).includes(keywords[i])));
    $("#series").innerHTML=grid(list.slice(0,8));
    document.querySelectorAll("[data-theme-index]").forEach(b=>b.classList.toggle("active",Number(b.dataset.themeIndex)===i));
  }
  document.querySelectorAll("[data-theme-index]").forEach(b=>b.onclick=()=>series(Number(b.dataset.themeIndex)));series(0);
  let done=JSON.parse(localStorage.getItem("urhc-reading")||"{}");
  function render(){
    const annual=$("#reading-mode").value==="year",total=annual?365:Math.ceil(chapters.length/2);
    const input=$("#reading-day");input.max=total;const day=Math.max(1,Math.min(total,Number(input.value)||1));input.value=day;
    const start=annual?Math.floor((day-1)*chapters.length/365):(day-1)*2;
    const end=annual?Math.floor(day*chapters.length/365):Math.min(start+2,chapters.length);
    const key=(annual?"year":"two")+day;
    $("#reading-text").innerHTML='<div class="meta">Jour '+day+' / '+total+'</div><h2>'+esc(chapters.slice(start,end).join(" · "))+'</h2>';
    $("#reading-done").textContent=done[key]?"✓ Lu":"Marquer comme lu";
    $("#reading-prev").disabled=day===1;$("#reading-next").disabled=day===total;
    $("#reading-done").onclick=()=>{done[key]=!done[key];localStorage.setItem("urhc-reading",JSON.stringify(done));render();};
  }
  $("#reading-day").onchange=render;$("#reading-mode").onchange=()=>{$("#reading-day").value=1;render();};
  $("#reading-prev").onclick=()=>{$("#reading-day").value=Number($("#reading-day").value)-1;render();};
  $("#reading-next").onclick=()=>{$("#reading-day").value=Number($("#reading-day").value)+1;render();};render();
}
const service=()=>import("./platform-services.js");
function authPage(admin=false){
  main.innerHTML=heading(admin?"Espace de gestion":"Espace membre",admin?"Connexion à l’administration":"Mon espace","Connectez-vous avec votre compte Firebase.")+
    '<div class="detail-layout"><form class="panel stack" id="login-form"><h2>Connexion</h2><label>Adresse e-mail<input name="email" type="email" autocomplete="email" required></label>'+
    '<label>Mot de passe<input name="password" type="password" autocomplete="current-password" required></label>'+
    '<div class="actions"><button class="primary" type="submit">Se connecter</button>'+
    (admin?"":'<button type="button" id="register">Créer un compte</button>')+'</div><p id="auth-status" role="status"></p></form>'+
    '<aside class="panel"><h2>'+(admin?"Édition locale":"Communauté")+'</h2><p>'+(admin?"Le mode local permet de préparer des modifications sur cet appareil sans les publier en ligne.":"Un compte permet de proposer des publications à examiner.")+'</p>'+
    (admin?'<button id="local-preview">Ouvrir l’éditeur local</button>':link("communaute.html","Voir la communauté"))+'</aside></div>';
  async function submit(register){
    const f=new FormData($("#login-form")), status=$("#auth-status");status.textContent="Connexion en cours…";
    try{const api=await service();user=await api.signIn(f.get("email"),f.get("password"),register);
      if(admin){localMode=false;sessionStorage.removeItem("urhc-local-mode");await loadRemote();adminPanel();}
      else location.href="profil.html";
    }catch(e){status.textContent="Connexion impossible : "+e.message;}
  }
  $("#login-form").onsubmit=e=>{e.preventDefault();submit(false);};
  if($("#register"))$("#register").onclick=()=>{if($("#login-form").reportValidity())submit(true);};
  if($("#local-preview"))$("#local-preview").onclick=()=>{localMode=true;sessionStorage.setItem("urhc-local-mode","1");adminPanel();};
}
async function loadRemote(){
  try{remote=await (await service()).readEditorial();}catch(e){return false;}return true;
}
function profile(){
  if(!user){authPage();return;}
  main.innerHTML=heading("Espace membre","Mon profil","Votre espace personnel.")+
    '<div class="panel stack"><h2>Compte</h2><p>'+esc(user.email)+'</p><div class="actions">'+link("communaute.html","Proposer une publication",true)+
    '<button id="logout">Se déconnecter</button></div></div>';
  $("#logout").onclick=async()=>{await (await service()).signOut();user=null;authPage();};
}
function communityPage(){
  main.innerHTML=heading("Communauté","Participer à la vie de l’Église","Proposez une annonce ou un témoignage aux responsables.")+
    '<div class="detail-layout"><form class="panel stack" id="proposal"><h2>Nouvelle proposition</h2><label>Titre<input name="title" required maxlength="150"></label>'+
    '<label>Type<select name="type"><option>Annonce</option><option>Témoignage</option><option>Événement</option><option>Solidarité</option><option>Engagement e-Talents</option><option>Autre</option></select></label>'+
    '<label>Message<textarea name="body" required maxlength="5000"></textarea></label><button class="primary">Envoyer pour examen</button><p id="proposal-status" role="status"></p></form>'+
    '<aside class="panel"><h2>Comment participer</h2><p>Connectez-vous pour envoyer une proposition. Les responsables pourront ensuite l’examiner.</p>'+link("connexion.html","Mon compte")+'</aside></div>'+
    section("Publications de la communauté","","",renderEntries("communaute"));
  const requested=new URLSearchParams(location.search).get("type");
  if(requested)for(const option of $("#proposal select").options)if(option.text===requested)option.selected=true;
  $("#proposal").onsubmit=async e=>{
    e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),status=$("#proposal-status");
    try{const api=await service();const u=await api.session();if(!u){status.innerHTML='Connectez-vous pour envoyer votre proposition. '+link("connexion.html","Connexion");return;}
      await api.submitProposal(data);e.target.reset();status.textContent="Proposition envoyée pour examen.";
    }catch(err){status.textContent="Envoi impossible : "+err.message;}
  };
}
function entries(key){
  const defaults={
    histoire:[{title:"Notre histoire depuis 1973",date:"République du Bénin",body:"L’Église Évangélique Union Renaissance d’Hommes en Christ est née en 1973 au Bénin. Son histoire est marquée par la prédication de l’Évangile, la sanctification et la communion fraternelle."},
      {title:"Une œuvre au service des communautés",body:"Au fil des décennies, l’Église poursuit l’implantation de communautés, la formation de disciples et les actions sociales auprès des personnes dans le besoin."}],
    vision:inst.pillars.map(([title,body])=>({title,body})),
    ministeres:inst.ministries.map(([title,tag,body,time])=>({title,tag,body,time})),
    agenda:inst.meetings.map(([tag,time,title])=>({tag,time,title,body:""})),
    confession:inst.confession.map(([title,body])=>({title,body})),
    temoignages:[
      {title:"Foi et restauration",body:"Un récit communiqué évoque le rôle de l’enseignement biblique, de la prière et de la fraternité dans la restauration du foyer."},
      {title:"Jeunesse et engagement",body:"Un témoignage décrit l’accompagnement reçu auprès des jeunes et la place des études bibliques dans leur parcours."},
      {title:"Compassion et soutien",body:"Un récit souligne la présence fraternelle et le soutien concret apportés pendant une période difficile."},
      {title:"Service dans la prière",body:"Un témoignage met en avant la formation biblique et l’engagement dans une cellule de prière."}
    ]
  };
  return local.pages[key]||remote.pages[key]||defaults[key]||[];
}
function renderEntries(key){
  const items=entries(key);
  return items.length?'<div class="panel-grid">'+items.map(e=>'<article class="panel"><div class="meta">'+esc(e.date||titleFor[key]||"Publication")+'</div><h2>'+esc(e.title)+'</h2><p>'+esc(e.body)+'</p></article>').join("")+'</div>':empty("Aucune publication renseignée pour le moment.");
}
async function save(kind,key,value){
  if(localMode){
    local[kind]||={};local[kind][key]=value;localStorage.setItem(localKey,JSON.stringify(local));
  }else{
    await (await service()).saveEditorial(kind,key,value);
    remote[kind]||={};remote[kind][key]=value;
    if(local[kind]?.[key]){delete local[kind][key];localStorage.setItem(localKey,JSON.stringify(local));}
  }
}
function adminPanel(){
  main.innerHTML=heading("Gestion","Administration URHC","Gérez les médias, les rubriques et la programmation depuis cet espace séparé.")+
    '<div class="admin-layout"><aside class="panel side"><div class="meta">'+(localMode?"Mode local":"Compte connecté")+'</div><div class="stack">'+
    [["dashboard","Tableau de bord"],["catalog","Catalogue"],["pages","Pages éditoriales"],["tv","TV et programmation"],["identity","Identité et accueil"],["uploads","Médias Cloudinary"],["proposals","Propositions"]].map(([k,t])=>'<button data-tab="'+k+'">'+t+'</button>').join("")+
    '<button id="admin-exit">Quitter l’éditeur</button></div></aside><div id="admin-content"></div></div><dialog id="editor"></dialog>';
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>adminTab(b.dataset.tab));
  $("#admin-exit").onclick=async()=>{if(!localMode&&user)await (await service()).signOut();user=null;localMode=false;sessionStorage.removeItem("urhc-local-mode");authPage(true);};
  adminTab("dashboard");
}
function adminTab(tab){
  const root=$("#admin-content");
  document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("primary",b.dataset.tab===tab));
  if(tab==="dashboard"){
    const list=allMedia();
    root.innerHTML='<div class="stats">'+[["Médias visibles",list.length],["Musique",list.filter(isMusic).length],["Prédications",list.filter(isSermon).length],["Masqués",base.length-list.length]].map(([t,n])=>'<div class="panel stat"><span class="muted">'+t+'</span><strong>'+n.toLocaleString("fr-FR")+'</strong></div>').join("")+
      '</div>'+section("Accès rapides","","",'<div class="actions"><button data-go="catalog" class="primary">Modifier le catalogue</button><button data-go="pages">Éditer les pages</button></div>')+
      (localMode?'<p class="muted">Les modifications locales restent dans ce navigateur.</p>':"");
    root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>adminTab(b.dataset.go));return;
  }
  if(tab==="catalog"){adminCatalog(root);return;}
  if(tab==="pages"){adminPages(root);return;}
  if(tab==="tv"){adminTV(root);return;}
  if(tab==="identity"){adminIdentity(root);return;}
  if(tab==="uploads"){adminUploads(root);return;}
  if(tab==="proposals"){adminProposals(root);return;}
}
function adminCatalog(root){
  root.innerHTML='<div class="panel"><h2>Catalogue complet</h2><p>Modifier, masquer ou réafficher une fiche. Les données du recensement restent disponibles.</p>'+
    '<div class="filters"><label class="search">Recherche<input id="admin-q" placeholder="Titre, chaîne, groupe…"></label><label>Affichage<select id="visibility"><option value="">Tous</option><option value="visible">Visibles</option><option value="hidden">Masqués</option></select></label></div>'+
    '<div id="admin-rows"></div><div class="pager" id="admin-pager"></div></div>';
  let index=0;const size=25;
  function render(){
    const raw=base.map(r=>({...r,...(remote.media[r.id]||{}),...(local.media[r.id]||{})})).concat(Object.values({...remote.media,...local.media}).filter(r=>!baseById.has(r.id)));
    const q=$("#admin-q").value, v=$("#visibility").value;
    const list=raw.filter(r=>match(r,q)&&(!v||(v==="hidden"?r.hidden:!r.hidden)));
    index=Math.min(index,Math.max(0,Math.ceil(list.length/size)-1));
    $("#admin-rows").innerHTML='<p class="meta">'+list.length+' fiche(s)</p>'+list.slice(index*size,(index+1)*size).map(r=>
      '<div class="admin-row">'+(thumb(r)?'<img src="'+esc(thumb(r))+'" alt="" loading="lazy">':"")+
      '<div class="grow"><h3>'+esc(r.title)+'</h3><span class="muted">'+esc(r.category)+(r.hidden?" · Masqué":"")+'</span></div>'+
      '<button class="mini" data-edit="'+esc(r.id)+'">Modifier</button><button class="mini" data-toggle="'+esc(r.id)+'">'+(r.hidden?"Réafficher":"Retirer")+'</button></div>').join("");
    $("#admin-pager").innerHTML=list.length>size?'<button id="aprev" '+(index===0?"disabled":"")+'>←</button><span>'+(index+1)+' / '+Math.ceil(list.length/size)+'</span><button id="anext" '+((index+1)*size>=list.length?"disabled":"")+'>→</button>':"";
    if($("#aprev")){$("#aprev").onclick=()=>{index--;render();};$("#anext").onclick=()=>{index++;render();};}
    root.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editMedia(b.dataset.edit,render));
    root.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{
      const r=mediaById(b.dataset.toggle);b.disabled=true;
      try{await save("media",r.id,{...r,hidden:!r.hidden});render();toast(r.hidden?"Fiche réaffichée.":"Fiche retirée du site.");}
      catch(e){b.disabled=false;toast("Modification impossible : "+e.message);}
    });
  }
  $("#admin-q").oninput=$("#visibility").onchange=()=>{index=0;render();};render();
}
function editMedia(id,after){
  const r=mediaById(id),d=$("#editor");
  d.innerHTML='<form class="stack" id="media-edit"><h2>Modifier la fiche</h2>'+
      [["title","Titre"],["category","Catégorie"],["group","Groupe"],["rhythm","Rythme"],["year","Année"],["parish","Paroisse"],["region","Région"],["speaker","Intervenant"],["language","Langue"],["thumbnail","URL de miniature"],["originalUrl","Fichier original autorisé · assets/… ou URL Cloudinary"]].map(([k,t])=>
      '<label>'+t+'<input name="'+k+'" value="'+esc(r[k]||"")+'" '+(k==="title"?"required":"")+'></label>').join("")+
    '<label>Description<textarea name="description">'+esc(r.description||"")+'</textarea></label>'+
    '<label><input name="hidden" type="checkbox" style="width:auto" '+(r.hidden?"checked":"")+'> Masquer cette vidéo</label>'+
    '<div class="actions"><button class="primary">Enregistrer</button><button type="button" id="close-editor">Annuler</button></div><p id="edit-status" role="status"></p></form>';
  $("#close-editor").onclick=()=>d.close();
  $("#media-edit").onsubmit=async e=>{
    e.preventDefault();const f=new FormData(e.target), value={...r,...Object.fromEntries(f),hidden:f.has("hidden")};
    if(value.originalUrl&&!originalFileUrl(value.originalUrl)){ $("#edit-status").textContent="Indiquez un chemin assets/ ou une URL Cloudinary.";return;}
    try{await save("media",id,value);d.close();after();toast("Fiche enregistrée.");}
    catch(err){$("#edit-status").textContent="Enregistrement impossible : "+err.message;}
  };
  d.showModal();
}
function adminPages(root){
  const keys=["actualites","evenements","histoire","vision","confession","direction","ministeres","agenda","temoignages","paroisses","solidarite","dons","contact","communaute"];
  root.innerHTML='<div class="panel stack"><h2>Pages éditoriales</h2><label>Rubrique<select id="page-key">'+keys.map(k=>'<option value="'+k+'">'+esc(titleFor[k]||k)+'</option>').join("")+'</select></label>'+
    '<form id="post-form" class="stack"><label>Titre<input name="title" required></label><label>Date ou mention<input name="date"></label><label>Département ou thème<input name="tag"></label><label>Horaire<input name="time"></label><label>Texte<textarea name="body"></textarea></label>'+
    '<button class="primary">Ajouter la publication</button></form><div id="post-list"></div><p id="post-status" role="status"></p></div>';
  let editing=-1;
  function render(){
    const key=$("#page-key").value, list=entries(key);
    $("#post-list").innerHTML=list.length?list.map((p,i)=>'<div class="admin-row"><div class="grow"><h3>'+esc(p.title)+'</h3><p class="muted">'+esc(p.body).slice(0,100)+'</p></div><button data-post="'+i+'">Modifier</button><button data-remove="'+i+'">Retirer</button></div>').join(""):empty("Aucune publication.");
    root.querySelectorAll("[data-post]").forEach(b=>b.onclick=()=>{
      editing=Number(b.dataset.post);const p=list[editing], f=$("#post-form");for(const k of ["title","body","date","tag","time"])f.elements[k].value=p[k]||"";f.querySelector("button").textContent="Enregistrer les modifications";f.scrollIntoView({block:"center"});
    });
    root.querySelectorAll("[data-remove]").forEach(b=>b.onclick=async()=>{
      const next=list.filter((_,i)=>i!==Number(b.dataset.remove));
      try{await save("pages",key,next);reset();render();toast("Publication retirée.");}catch(e){$("#post-status").textContent=e.message;}
    });
  }
  function reset(){editing=-1;$("#post-form").reset();$("#post-form button").textContent="Ajouter la publication";}
  $("#page-key").onchange=()=>{reset();render();};
  $("#post-form").onsubmit=async e=>{
    e.preventDefault();const key=$("#page-key").value,p=Object.fromEntries(new FormData(e.target)),list=[...entries(key)];
    if(editing<0)list.push(p);else list[editing]=p;
    try{await save("pages",key,list);reset();render();toast("Page enregistrée.");}catch(err){$("#post-status").textContent=err.message;}
  };render();
}
function adminTV(root){
  const settings={...remote.settings,...local.settings}, ids=[...(settings.programs||[])];
  root.innerHTML='<div class="panel stack"><h2>Programmation TV</h2><form id="live-settings"><label>Adresse du direct officiel<input type="url" name="live" value="'+esc(settings.live||"")+'" placeholder="https://…"></label><button class="primary">Enregistrer le direct</button></form>'+
    '<label>Rechercher un programme<input id="program-q" placeholder="Titre ou chaîne"></label><div id="program-results"></div><h2>Ordre des programmes</h2><div id="program-list"></div><button id="save-programs" class="primary">Enregistrer la grille</button><p id="tv-status" role="status"></p></div>';
  function render(){
    $("#program-list").innerHTML=ids.length?ids.map((id,i)=>'<div class="admin-row"><div class="grow">'+esc(mediaById(id).title||id)+'</div><button data-up="'+i+'">↑</button><button data-del="'+i+'">Retirer</button></div>').join(""):empty("Sans grille, la sélection automatique est utilisée.");
    root.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.up);if(i>0)[ids[i-1],ids[i]]=[ids[i],ids[i-1]];render();});
    root.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{ids.splice(Number(b.dataset.del),1);render();});
  }
  $("#program-q").oninput=e=>{
    const q=e.target.value.trim(), list=q?allMedia().filter(r=>match(r,q)).slice(0,8):[];
    $("#program-results").innerHTML=list.map(r=>'<div class="admin-row"><div class="grow">'+esc(r.title)+'</div><button data-add="'+esc(r.id)+'">Ajouter</button></div>').join("");
    root.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{ids.push(b.dataset.add);render();toast("Programme ajouté.");});
  };
  $("#live-settings").onsubmit=async e=>{e.preventDefault();try{await save("settings","live",new FormData(e.target).get("live"));toast("Direct enregistré.");}catch(err){$("#tv-status").textContent=err.message;}};
  $("#save-programs").onclick=async()=>{try{await save("settings","programs",ids);toast("Grille enregistrée.");}catch(err){$("#tv-status").textContent=err.message;}};render();
}
function adminUploads(root){
  root.innerHTML='<form id="upload-form" class="panel stack"><h2>Ajouter un média Cloudinary</h2><label>Fichier<input type="file" name="file" accept="audio/*,video/*,image/*" required></label>'+
    '<label>Titre<input name="title" required></label><label>Catégorie<input name="category" value="Musique" required></label><button class="primary">Téléverser et ajouter</button><p id="upload-status" role="status"></p></form>';
  $("#upload-form").onsubmit=async e=>{
    e.preventDefault();const f=new FormData(e.target),status=$("#upload-status");status.textContent="Téléversement en cours…";
    try{const api=await service(), result=await api.uploadMedia(f.get("file"));
      const id=crypto.randomUUID(),r={id,title:f.get("title"),category:f.get("category"),url:result.secure_url,hidden:false};
      await save("media",id,r);status.textContent="Média ajouté au catalogue.";e.target.reset();
    }catch(err){status.textContent="Opération impossible : "+err.message;}
  };
}
function adminIdentity(root){
  const s={...remote.settings,...local.settings};
  root.innerHTML='<form id="identity-form" class="panel stack"><h2>Identité visuelle</h2><label>URL du logo officiel<input name="logo" type="url" value="'+esc(s.logo||"")+'"></label>'+
    '<label>Titre d’accueil<input name="heroTitle" value="'+esc(s.heroTitle||"")+'"></label><label>Texte d’accueil<textarea name="heroText">'+esc(s.heroText||"")+'</textarea></label>'+
    '<label>Adresse du fichier audio autorisé<input name="welcomeAudio" placeholder="assets/accueil.mp3 ou URL HTTPS" value="'+esc(s.welcomeAudio||"")+'"></label>'+
    '<label>Envoyer un audio vers Cloudinary<input id="welcome-file" type="file" accept="audio/*"></label><button type="button" id="welcome-upload">Téléverser cet audio</button>'+
    '<button class="primary">Enregistrer</button><p id="identity-status" role="status"></p></form>';
  $("#identity-form").onsubmit=async e=>{
    e.preventDefault();const f=new FormData(e.target);
    try{for(const key of ["logo","welcomeAudio","heroTitle","heroText"])await save("settings",key,f.get(key));applyIdentity();$("#identity-status").textContent="Identité enregistrée.";}
    catch(err){$("#identity-status").textContent=err.message;}
  };
  $("#welcome-upload").onclick=async()=>{
    const file=$("#welcome-file").files[0],status=$("#identity-status");if(!file){status.textContent="Choisissez un fichier audio.";return;}
    status.textContent="Téléversement en cours…";
    try{const result=await (await service()).uploadMedia(file);$("#identity-form").elements.welcomeAudio.value=result.secure_url;status.textContent="Audio envoyé. Enregistrez l’identité pour l’utiliser.";}
    catch(e){status.textContent="Téléversement impossible : "+e.message;}
  };
}
let welcomeAudio;
function applyIdentity(){
  const s={...remote.settings,...local.settings}, mark=$(".brand-icon");
  if(s.logo&&/^https:\/\//i.test(s.logo)){mark.innerHTML='<img src="'+esc(s.logo)+'" alt="Logo URHC">';}
  if(!s.welcomeAudio||!(/^(https:\/\/|assets\/[^:])/i.test(s.welcomeAudio))||page==="administration"||$("#sound-control"))return;
  const button=document.createElement("button");button.id="sound-control";button.textContent="♫ Son";button.className="sound-control";
  document.querySelector(".header-inner").append(button);
  welcomeAudio=new Audio(s.welcomeAudio);welcomeAudio.loop=true;welcomeAudio.volume=.35;
  welcomeAudio.onplay=()=>button.textContent="♫ Couper";
  welcomeAudio.onpause=()=>button.textContent="♫ Son";
  if(localStorage.getItem("urhc-sound")!=="off"&&!["tv","media"].includes(page))welcomeAudio.play().catch(()=>{});
  button.onclick=async()=>{if(welcomeAudio.paused){try{await welcomeAudio.play();localStorage.setItem("urhc-sound","on");}catch{toast("Lecture audio indisponible.");}}else{welcomeAudio.pause();localStorage.setItem("urhc-sound","off");}};
}
function adminProposals(root){
  root.innerHTML='<div class="panel"><h2>Propositions des membres</h2><div id="proposal-list"></div></div>';
  async function render(){
    try{const api=await service(),list=await api.readProposals();
      $("#proposal-list").innerHTML=list.filter(p=>p.status==="En attente").map(p=>'<div class="panel stack"><h3>'+esc(p.title)+'</h3><p>'+esc(p.body)+'</p><div class="actions"><button data-accept="'+esc(p.id)+'">Publier</button><button data-reject="'+esc(p.id)+'">Refuser</button></div></div>').join("")||empty("Aucune proposition en attente.");
      root.querySelectorAll("[data-accept],[data-reject]").forEach(b=>b.onclick=async()=>{
        const id=b.dataset.accept||b.dataset.reject,p=list.find(x=>x.id===id);
        try{if(b.dataset.accept){const key=p.type==="Témoignage"?"temoignages":"communaute";await save("pages",key,[...entries(key),{title:p.title,body:p.body}]);}
          await api.reviewProposal(id,b.dataset.accept?"Publié":"Refusé");render();
        }catch(err){toast(err.message);}
      });
    }catch(err){$("#proposal-list").innerHTML=empty("Lecture impossible : "+err.message);}
  }
  if(localMode){$("#proposal-list").innerHTML=empty("Connectez un compte pour consulter les propositions en ligne.");return;}render();
}
function tvLocalPlayer(){
  const panel=document.createElement("section");panel.className="section panel stack";
  panel.innerHTML='<div class="meta">Lecteur de diffusion</div><h2>Lecture en continu</h2><p>Sélectionnez des fichiers dont vous disposez pour les lire en boucle sur cet appareil.</p>'+
    '<label>Vidéos et audios locaux<input id="tv-files" type="file" accept="video/*,audio/*" multiple></label>'+
    '<video id="tv-player" controls playsinline hidden style="width:100%;max-height:440px;background:#160306"></video>'+
    '<div class="actions"><button class="primary" id="tv-play">Lancer la boucle</button><button id="tv-stop">Arrêter</button><span class="muted" id="tv-now"></span></div>';
  main.append(panel);
  const player=$("#tv-player");let files=[],i=0,active=false,url="";
  player.addEventListener("play",()=>announcePlayback("local"));
  document.addEventListener("urhc-play-start",e=>{if(e.detail.source!=="local"&&!player.paused){active=false;player.pause();}});
  function next(){
    if(!active||!files.length)return;
    if(url)URL.revokeObjectURL(url);
    const f=files[i++%files.length];url=URL.createObjectURL(f);player.src=url;
    $("#tv-now").textContent=f.name;player.play().catch(()=>toast("Utilisez le bouton lecture du lecteur."));
  }
  $("#tv-play").onclick=()=>{files=[...$("#tv-files").files];if(!files.length)return toast("Choisissez des fichiers.");player.hidden=false;active=true;i=0;next();};
  $("#tv-stop").onclick=()=>{active=false;player.pause();};player.onended=next;
}
function renderPage(){
  if(page==="index")home();
  else if(["music","predications","bibliotheque"].includes(page))browse();
  else if(page==="media")mediaPage();
  else if(page==="tv"){television();tvLocalPlayer();}
  else if(page==="programmation")schedule();
  else if(page==="parcours")journey();
  else if(page==="ressources")resources();
  else if(page==="communaute")communityPage();
  else if(["vision","direction","ministeres","temoignages","agenda"].includes(page))institutionPage();
  else if(infoPages[page])infoPage();
  else if(page==="connexion")authPage();
  else if(page==="profil")profile();
  else if(page==="administration")authPage(true);
  else if(page==="plan"){
    main.innerHTML=heading("Navigation","Plan du site","Retrouvez les rubriques publiques.")+
      '<div class="panel-grid">'+Object.entries(titleFor).filter(([k])=>!["media","profil"].includes(k)).map(([k,t])=>'<div class="panel">'+link(k+".html",t)+'</div>').join("")+'</div>';
  }else if(page==="confidentialite"){
    main.innerHTML=heading("Informations","Confidentialité","Informations sur les données utilisées par cette version.")+
      '<div class="panel stack"><h2>Données du navigateur</h2><p>Les préférences, mentions J’aime et modifications de l’éditeur local sont conservées sur cet appareil.</p><h2>Compte et propositions</h2><p>La connexion et les propositions utilisent Firebase. Les fichiers téléversés depuis l’éditeur sont envoyés à Cloudinary.</p><p>La politique officielle et les coordonnées du responsable doivent être renseignées par l’Église avant publication.</p>'+link("contact.html","Contact")+'</div>';
  }else if(page==="mentions"){
    main.innerHTML=heading("Informations","Mentions légales","Église Évangélique Union Renaissance d’Hommes en Christ.")+
      '<div class="panel stack"><h2>Éditeur du site</h2><p>Les coordonnées officielles de l’éditeur et de l’hébergeur doivent être complétées avant la mise en ligne publique.</p><h2>Contenus</h2><p>Les vidéos restent accessibles dans leurs lecteurs d’origine. Les droits sur les contenus appartiennent à leurs titulaires respectifs.</p>'+link("contact.html","Informations de contact")+'</div>';
  }
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-like]");if(!b)return;
  const id=b.dataset.like, list=likes(), next=list.includes(id)?list.filter(x=>x!==id):[...list,id];
  localStorage.setItem("urhc-likes-v2",JSON.stringify(next));
  document.querySelectorAll("[data-like]").forEach(x=>{if(x.dataset.like===id){x.textContent=next.includes(id)?"♥":"♡";x.setAttribute("aria-pressed",String(next.includes(id)));}});
});
$("#mobile-menu").onclick=()=>{const open=$("#nav").classList.toggle("open");$("#mobile-menu").setAttribute("aria-expanded",String(open));};
renderPage();
applyIdentity();
const initialWatch=new URLSearchParams(location.search).get("watch");
if(initialWatch&&!sharedDialog?.open)openSharedPlayer(initialWatch,window.urhcPlaybackQueue||[],"restore");
document.getElementById("site-back")?.addEventListener("click",()=>{
  let internal=false;try{internal=new URL(document.referrer).origin===location.origin;}catch{}
  if(internal||history.state?.urhcPlayer)history.back();else location.href="index.html";
});
requestAnimationFrame(()=>$("#site-loader")?.classList.add("done"));
if(page==="administration"){
  if(sessionStorage.getItem("urhc-local-mode")==="1"){localMode=true;adminPanel();}
  else service().then(api=>api.session()).then(async u=>{
    if(u){user=u;await loadRemote();adminPanel();}
  }).catch(()=>{});
}else{
  if(page==="profil")service().then(api=>api.session()).then(u=>{user=u;profile();}).catch(()=>{});
  loadRemote().then(changed=>{
    applyIdentity();
    if(changed&&Object.values(remote).some(x=>Object.keys(x).length)&&!["connexion","profil","communaute"].includes(page)){
      if(!sharedDialog?.open&&!document.activeElement?.matches("input,textarea,select,video,audio"))renderPage();
    }
  });
}
