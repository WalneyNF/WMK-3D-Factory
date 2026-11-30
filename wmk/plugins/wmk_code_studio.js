(function(){
let action;
const examples={
mesa:[{type:'box',name:'Tampo',size:[16,1,10],position:[0,10,0]},...[-6,6].flatMap(x=>[-3.5,3.5].map(z=>({type:'box',name:'Pe',size:[1,10,1],position:[x,4.5,z]})))],
roda:[{type:'cylinder',name:'Pneu',radius:5,height:3,segments:32}],
torre:[{type:'box',name:'Base',size:[8,2,8]},{type:'cylinder',name:'Coluna',radius:2,height:16,position:[0,9,0]},{type:'box',name:'Cabine',size:[8,4,8],position:[0,19,0]}],
aviao:[{type:'sphere',name:'Fuselagem',size:[24,5,5]},{type:'box',name:'Asa',size:[6,.5,26]},{type:'box',name:'Cauda',size:[4,.5,10],position:[10,1,0]}],
galeria:[{type:'box',name:'Cubo',size:[6,6,6],position:[-10,3,0]},{type:'sphere',name:'Esfera',size:[6,6,6],position:[0,3,0]},{type:'cylinder',name:'Cilindro',radius:3,height:6,position:[10,3,0]}]
};
function procedural(o,n,num,vec){
const rows=[],v=(a)=>vec(a,-200,200),rad=x=>num(x,.01,100);
const list=(a,min=2)=>{if(!Array.isArray(a)||a.length<min||a.length>64)throw Error('Lista de 2 a 64 pontos/secoes');return a;};
const ring=(center,u,w,rx,ry)=>Array.from({length:n},(_,j)=>{const t=2*Math.PI*j/n;return center.clone().addScaledVector(u,rx*Math.cos(t)).addScaledVector(w,ry*Math.sin(t));});
const X=new THREE.Vector3(1,0,0),Z=new THREE.Vector3(0,0,-1);
if(o.type==='loft'||o.type==='revolve'){
let last=-Infinity;
for(const s of list(o.sections)){if(!Array.isArray(s)||s.length!==(o.type==='loft'?3:2))throw Error('Secao invalida');const y=num(s[0],-200,200);if(y<=last)throw Error('Alturas devem crescer');last=y;rows.push(ring(new THREE.Vector3(0,y,0),X,Z,rad(s[1]),rad(o.type==='loft'?s[2]:s[1])));}
}else if(o.type==='sweep'){
const p=list(o.points).map(a=>new THREE.Vector3(...v(a)));const r=rad(o.radius??1);
let prev;
for(let i=0;i<p.length;i++){if(i&&p[i].distanceTo(p[i-1])<.0001)throw Error('Pontos repetidos');const t=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize();if(t.lengthSq()<.5)throw Error('Curva degenerada');let u=prev?prev.clone().addScaledVector(t,-prev.dot(t)):new THREE.Vector3(0,1,0).cross(t);if(u.lengthSq()<.00001)u=new THREE.Vector3(1,0,0).cross(t);u.normalize();prev=u;rows.push(ring(p[i],u,t.clone().cross(u),r,r));}
}else{
const pts=list(o.outline,3).map(a=>{if(!Array.isArray(a)||a.length!==2)throw Error('Contorno XY invalido');return new THREE.Vector2(num(a[0],-200,200),num(a[1],-200,200));});const shape=new THREE.Shape(pts);return new THREE.ExtrudeGeometry(shape,{depth:num(o.height??2,.01,200),bevelEnabled:false});
}
const k=rows[0].length,positions=rows.flat().flatMap(p=>p.toArray()),indices=[];
for(let i=0;i<rows.length-1;i++)for(let j=0;j<k;j++){const a=i*k+j,b=i*k+(j+1)%k;indices.push(a,b,b+k,a,b+k,a+k);}
for(const i of [0,rows.length-1]){const center=rows[i].reduce((a,b)=>a.add(b),new THREE.Vector3()).multiplyScalar(1/k),a=positions.length/3;positions.push(...center.toArray());for(let j=0;j<k;j++){const b=i*k+j,d=i*k+(j+1)%k;indices.push(...(i===0?[a,d,b]:[a,b,d]));}}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function prepare(source){
const data=JSON.parse(source);if(!Array.isArray(data)||!data.length||data.length>100)throw Error('Use uma lista de 1 a 100 componentes.');
const num=(x,min,max)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max)throw Error('Numero fora dos limites');return x;};
const vec=(a,min,max)=>{if(!Array.isArray(a)||a.length!==3)throw Error('Vetor deve ter 3 numeros');return a.map(x=>num(x,min,max));};
const prepared=data.map(o=>{
if(!o||!['box','sphere','cylinder','loft','sweep','revolve','extrude'].includes(o.type))throw Error('Tipo desconhecido');
const p=vec(o.position||[0,0,0],-1000,1000),size=vec(o.size||[6,6,6],.01,200),n=Math.round(num(o.segments??24,8,48));
let g;if(o.type==='box')g=new THREE.BoxGeometry(...size);else if(o.type==='sphere'){g=new THREE.SphereGeometry(1,n,Math.max(4,n/2|0));g.scale(...size.map(x=>x/2));}else if(o.type==='cylinder')g=new THREE.CylinderGeometry(num(o.radius??3,.01,100),num(o.radius??3,.01,100),num(o.height??6,.01,200),n);else g=procedural(o,n,num,vec);
const rot=vec(o.rotation||[0,0,0],-360,360);g.rotateX(rot[0]*Math.PI/180);g.rotateY(rot[1]*Math.PI/180);g.rotateZ(rot[2]*Math.PI/180);const a=g.attributes.position,idx=g.index,verts=[],faces=[],map=new Map(),keys=[];
for(let i=0;i<a.count;i++){const q=[a.getX(i),a.getY(i),a.getZ(i)].map((x,j)=>x+p[j]),k=q.map(x=>x.toFixed(6)).join(',');if(!map.has(k)){map.set(k,verts.length);verts.push(q);}keys.push(map.get(k));}
for(let i=0;i<(idx?idx.count:a.count);i+=3){const f=[0,1,2].map(j=>keys[idx?idx.getX(i+j):i+j]);if(new Set(f).size===3)faces.push(f);}g.dispose();return {name:String(o.name||o.type).slice(0,80),verts,faces};
});
return prepared;
}
function build(source){const prepared=prepare(source);
const created=[];Undo.initEdit({elements:created,outliner:true,selection:true});
try{for(const o of prepared){const m=new Mesh({name:o.name,vertices:{}}),keys=o.verts.map(p=>m.addVertices(p)[0]);for(const f of o.faces)m.addFaces(new MeshFace(m,{vertices:f.map(i=>keys[i])}));created.push(m);m.init();}Undo.finishEdit('WMK Code Studio',{elements:created,outliner:true,selection:true});Canvas.updateView({elements:created,element_aspects:{geometry:true,faces:true,uv:true}});return created.length;}catch(e){Undo.cancelEdit();throw e;}
}
Object.assign(examples,{
cadeira:[{type:'box',name:'Assento',size:[6,1,6],position:[0,5,0]},...[-2.4,2.4].flatMap(x=>[-2.4,2.4].map(z=>({type:'box',name:'Pe',size:[.8,5,.8],position:[x,2.5,z]}))),{type:'box',name:'Encosto',size:[6,5,1],position:[0,8,2.5]}],
casa:[{type:'box',name:'Casa',size:[12,8,10],position:[0,4,0]},{type:'box',name:'Cobertura',size:[14,1,12],position:[0,8.5,0]},{type:'box',name:'Porta',size:[3,5,.3],position:[0,2.5,-5.1]}],
robo:[{type:'box',name:'Tronco',size:[6,8,4],position:[0,10,0]},{type:'sphere',name:'Cabeca',size:[5,5,5],position:[0,16,0]},...[-1,1].flatMap(i=>[{type:'box',name:'Braco',size:[2,7,2],position:[i*4,10,0]},{type:'box',name:'Perna',size:[2,6,2],position:[i*1.7,3,0]}])],
carro:[{type:'box',name:'Chassi',size:[14,2,7],position:[0,3,0]},{type:'box',name:'Cabine',size:[7,3,6],position:[0,5.5,0]},...[-5,5].flatMap(x=>[-3.8,3.8].map(z=>({type:'cylinder',name:'Roda',radius:2,height:1.5,rotation:[90,0,0],position:[x,2,z]})))]
});
examples.mesa.forEach(o=>{if(o.name==='Pe')o.position[1]=5;});
examples.mesa[0].position[1]=10.5;
examples.roda[0].rotation=[90,0,0];
for(let i=1;i<=41;i++){const n=8+((i-1)%5)*8,r=1+i/10;const type=['loft','sweep','revolve','extrude'][(i-1)%4];examples['Lab '+String(i).padStart(2,'0')+' - '+type]=[{type,name:type+' '+i,segments:n,...(type==='loft'?{sections:[[0,r,r],[3,r*1.5,r],[6,r*.5,r*.7]]}:type==='revolve'?{sections:[[0,r],[2,r*1.3],[5,r*.6]]}:type==='sweep'?{radius:r/3,points:[[0,0,0],[3,2,0],[6,3,i/10]]}:{outline:[[0,0],[4,0],[4,3],[1,4],[0,3]],height:r})}];}
if(typeof globalThis.WMK_TEST_EXPORT==='function'){globalThis.WMK_TEST_EXPORT({prepare,examples});return;}
let panel,editor,textarea,source=JSON.stringify(examples.galeria,null,2);
function close(){if(editor){source=editor.getValue();editor.dispose();editor=null;}else if(textarea)source=textarea.value;if(panel)panel.remove();panel=null;textarea=null;}
function open(){
if(panel){panel.style.display='flex';return;}
panel=document.createElement('div');Object.assign(panel.style,{position:'fixed',top:'85px',left:'12px',width:'min(600px, 90vw)',height:'min(620px, 80vh)',minWidth:'300px',minHeight:'280px',resize:'both',overflow:'hidden',display:'flex',flexDirection:'column',background:'#18212b',color:'#e4edf5',border:'1px solid #52677b',zIndex:'100',boxShadow:'0 8px 30px #0008'});
const head=document.createElement('div');head.textContent='WMK Code Studio 0.5 — JSON';Object.assign(head.style,{padding:'10px',background:'#26384a',cursor:'move',userSelect:'none'});panel.append(head);
head.onpointerdown=e=>{if(e.target!==head)return;const r=panel.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;head.setPointerCapture(e.pointerId);head.onpointermove=q=>{panel.style.left=Math.max(0,Math.min(innerWidth-100,q.clientX-x))+'px';panel.style.top=Math.max(0,Math.min(innerHeight-40,q.clientY-y))+'px';};head.onpointerup=()=>head.onpointermove=null;};
const bar=document.createElement('div');Object.assign(bar.style,{display:'flex',flexWrap:'wrap',gap:'5px',padding:'6px'});panel.append(bar);
const sel=document.createElement('select');sel.style.cssText='min-width:140px;background:#26384a;color:white;';for(const k of Object.keys(examples)){const o=document.createElement('option');o.value=k;o.textContent=k;sel.append(o);}bar.append(sel);sel.value='galeria';sel.onchange=()=>{set(JSON.stringify(examples[sel.value],null,2));log.textContent='Exemplo carregado: '+sel.value;};
const get=()=>editor?editor.getValue():textarea.value;
const set=v=>{if(editor)editor.setValue(v);else textarea.value=v;};
const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:6px 10px;background:#30475b;color:white;border:1px solid #59768e;cursor:pointer;';b.onclick=e=>{e.preventDefault();e.stopPropagation();fn();};bar.append(b);};
const log=document.createElement('div');Object.assign(log.style,{padding:'8px',minHeight:'45px',whiteSpace:'pre-wrap',overflow:'auto',font:'12px monospace',background:'#101820'});
const run=()=>{try{if(!(Project&&Format&&Format.meshes&&Modes.edit))throw Error('Abra um Modelo Generico em modo Edit');log.textContent=build(get())+' malhas criadas. Ctrl+Z desfaz a geracao.';}catch(e){log.textContent='ERRO: '+e.message;}};
button('Carregar',()=>set(JSON.stringify(examples[sel.value],null,2)));button('Executar',run);button('Validar',()=>{try{const a=prepare(get());log.textContent='Geometria validada: '+a.length+' componentes. Validacao geometrica ao executar.';}catch(e){log.textContent='ERRO: '+e.message;}});button('Salvar JSON',()=>{const u=URL.createObjectURL(new Blob([get()],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='wmk-model.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});button('Formatar',()=>{try{set(JSON.stringify(JSON.parse(get()),null,2));log.textContent='JSON formatado';}catch(e){log.textContent=e.message;}});button('Copiar',async()=>{try{await navigator.clipboard.writeText(get());log.textContent='Copiado';}catch(e){log.textContent='Selecione o codigo e use Ctrl+C';}});button('Importar JSON',()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{if(i.files[0])set(await i.files[0].text());};i.click();});button('IA / Agentes',()=>{const d=document.createElement('div');Object.assign(d.style,{position:'fixed',inset:'8% 8%',zIndex:'200',background:'#18212b',display:'flex',flexDirection:'column',border:'1px solid #678'});const b=document.createElement('button');b.textContent='Fechar AI Studio';const frame=document.createElement('iframe');frame.src='http://127.0.0.1:8765';frame.style.cssText='flex:1;width:100%;border:0';const receive=e=>{if(e.origin!=='http://127.0.0.1:8765'||e.source!==frame.contentWindow||e.data?.type!=='wmk-recipe')return;try{const value=JSON.stringify(e.data.recipe,null,2);prepare(value);set(value);log.textContent='Receita IA validada; revise e execute.';}catch(err){log.textContent='IA: '+err.message;}};window.addEventListener('message',receive);b.onclick=()=>{window.removeEventListener('message',receive);d.remove();};d.append(b,frame);document.body.append(d);});button('Fechar',close);
const host=document.createElement('div');Object.assign(host.style,{flex:'1',minHeight:'0',position:'relative'});panel.append(host);
textarea=document.createElement('textarea');textarea.value=source;textarea.spellcheck=false;Object.assign(textarea.style,{width:'100%',height:'100%',boxSizing:'border-box',resize:'none',background:'#101820',color:'#bce0f8',font:'14px/1.5 monospace',padding:'10px',tabSize:'2'});host.append(textarea);panel.append(log);document.body.append(panel);
for(const ev of ['pointerdown','mousedown','click','wheel','keyup'])panel.addEventListener(ev,e=>e.stopPropagation());panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();run();}});
textarea.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();textarea.setRangeText('  ',textarea.selectionStart,textarea.selectionEnd,'end');}});
const activePanel=panel;
(async()=>{try{
if(!window.monaco?.editor){
const base='http://127.0.0.1:8765/monaco/vs';
const amd=await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=base+'/loader.js';s.onload=()=>resolve(window.require);s.onerror=()=>reject(Error('Falha ao baixar Monaco'));document.head.append(s);});
if(!amd?.config)throw Error('Loader AMD indisponivel');
amd.config({paths:{vs:base}});
await new Promise((resolve,reject)=>amd(['vs/editor/editor.main'],resolve,reject));
}
if(panel!==activePanel)return;
window.monaco.languages.json.jsonDefaults.setDiagnosticsOptions({validate:true,schemas:[{uri:'wmk://recipe',fileMatch:['*'],schema:{type:'array',minItems:1,maxItems:100,items:{type:'object',required:['type'],properties:{type:{enum:['box','sphere','cylinder','loft','sweep','revolve','extrude']},name:{type:'string'},size:{type:'array',description:'Dimensoes XYZ completas'},position:{type:'array',description:'Centro XYZ'},rotation:{type:'array',description:'Graus XYZ'},segments:{type:'integer',minimum:8,maximum:48},radius:{type:'number'},height:{type:'number'},sections:{type:'array',description:'Loft [y,raioX,raioZ]; revolve [y,raio]'},points:{type:'array',description:'Sweep: pontos XYZ'},outline:{type:'array',description:'Extrude: contorno XY'}}}}}]});
const value=textarea.value;const target=document.createElement('div');target.style.cssText='position:absolute;inset:0';host.append(target);
try{editor=window.monaco.editor.create(target,{value,language:'json',theme:'vs-dark',automaticLayout:true,fontSize:14,minimap:{enabled:false},wordWrap:'on'});textarea.remove();log.textContent='Monaco ativo';}catch(e){target.remove();throw e;}
}catch(e){if(panel===activePanel)log.textContent='Monaco falhou: '+e.message;}})();
}
Plugin.register('wmk_code_studio',{title:'WMK Code Studio',author:'Walney Moreira Klein',version:'0.5.0',variant:'both',description:'Editor flutuante de receitas JSON',onload(){action=new Action('wmk_code_studio_open',{name:'WMK Factory: Code Studio',icon:'code',condition:()=>!!(Project&&Format&&Format.meshes&&Modes.edit),click:open});MenuBar.menus.tools.addAction(action);},onunload(){close();if(action)action.delete();}});
})();