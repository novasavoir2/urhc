const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const path=require("node:path"),root=__dirname;
const window={addEventListener(){}};
vm.runInNewContext(fs.readFileSync(path.join(root,"catalog.js"),"utf8"),{window});
class ElementStub {
  constructor(){this.children=[];this.nodes=new Map();this.open=false;}
  querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,new ElementStub());return this.nodes.get(s);}
  setAttribute(){} addEventListener(){} append(x){this.children.push(x);}
  replaceChildren(...x){this.children=x;} showModal(){this.open=true;} close(){this.open=false;}
}
const stub={addEventListener(){},dispatchEvent(){},querySelector(){return new ElementStub();},
  createElement(){return new ElementStub();},body:{dataset:{page:"predications"},append(){}}};
const sandbox={window,document:stub,localStorage:{getItem(){return null;}},sessionStorage:{getItem(){return null;}},
  location:{search:"",href:"http://localhost/predications.html"},
  history:{state:null,pushState(s,_,u){this.state=s;},replaceState(s) {this.state=s;},back(){}},URL,URLSearchParams,console,
  BroadcastChannel:undefined,CustomEvent:class {},setTimeout,clearTimeout,setInterval,clearInterval};
const source=fs.readFileSync(path.join(root,"platform.js"),"utf8").replace(/\r\n/g,"\n");
const end=source.indexOf('document.addEventListener("click",e=>{\n  const b=e.target.closest("[data-like]")');
assert.ok(end>0,"Point de démarrage du test introuvable");
vm.runInNewContext(source.slice(0,end)+
  '\nwindow.testAPI={allMedia,match,isSermon,isMusic,canEmbed,mediaById,openSharedPlayer,moveShared,closeSharedPlayer,getDialog:()=>sharedDialog};',sandbox);
const {allMedia,match,isSermon,isMusic,canEmbed,mediaById,openSharedPlayer,moveShared,closeSharedPlayer,getDialog}=window.testAPI;
const records=allMedia();
assert.equal(records.length,4444);
assert.equal(new Set(records.map(x=>x.id)).size,4444);
const sermon=records.find(x=>isSermon(x)&&canEmbed(x));
assert.ok(sermon,"Prédication intégrable absente");
assert.ok(match(sermon,sermon.channel),"Recherche par chaîne");
assert.ok(match(sermon,sermon.title.slice(0,12)),"Recherche par titre");
const song=records.find(x=>isMusic(x)&&!x.originalUrl);
assert.ok(song&&!canEmbed(song),"Les chants nécessitent leur fichier autorisé");
assert.equal(mediaById(sermon.id).id,sermon.id);
const second=records.find(x=>x.id!==sermon.id&&canEmbed(x));
openSharedPlayer(sermon.id,[sermon.id,second.id]);
assert.equal(getDialog().open,true);
assert.equal(getDialog().querySelector("#shared-stage").children.length,1);
moveShared(1);
assert.equal(getDialog().querySelector("#shared-stage").children.length,1);
closeSharedPlayer(false);
assert.equal(getDialog().open,false);
assert.equal(getDialog().querySelector("#shared-stage").children.length,0);
console.log("OK : 4 444 fiches, identifiants uniques, recherche et classement.");
