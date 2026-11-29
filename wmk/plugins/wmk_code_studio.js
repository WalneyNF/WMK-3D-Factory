(function(){
let action;
const examples={
mesa:[{type:'box',name:'Tampo',size:[16,1,10],position:[0,10,0]},...[-6,6].flatMap(x=>[-3.5,3.5].map(z=>({type:'box',name:'Pe',size:[1,10,1],position:[x,4.5,z]})))],
roda:[{type:'cylinder',name:'Pneu',radius:5,height:3,segments:32}],
torre:[{type:'box',name:'Base',size:[8,2,8]},{type:'cylinder',name:'Coluna',radius:2,height:16,position:[0,9,0]},{type:'box',name:'Cabine',size:[8,4,8],position:[0,19,0]}],
aviao:[{type:'sphere',name:'Fuselagem',size:[24,5,5]},{type:'box',name:'Asa',size:[6,.5,26]},{type:'box',name:'Cauda',size:[4,.5,10],position:[10,1,0]}],
galeria:[{type:'box',name:'Cubo',size:[6,6,6],position:[-10,3,0]},{type:'sphere',name:'Esfera',size:[6,6,6],position:[0,3,0]},{type:'cylinder',name:'Cilindro',radius:3,height:6,position:[10,3,0]}]
};
function build(source){
const data=JSON.parse(source);if(!Array.isArray(data)||!data.length||data.length>100)throw Error('Use uma lista de 1 a 100 componentes.');
const num=(x,min,max)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max)throw Error('Numero fora dos limites');return x;};
const vec=(a,min,max)=>{if(!Array.isArray(a)||a.length!==3)throw Error('Vetor deve ter 3 numeros');return a.map(x=>num(x,min,max));};
const prepared=data.map(o=>{
if(!o||!['box','sphere','cylinder'].includes(o.type))throw Error('Tipo desconhecido');
const p=vec(o.position||[0,0,0],-1000,1000),size=vec(o.size||[6,6,6],.01,200),n=Math.round(num(o.segments??24,8,48));
let g;if(o.type==='box')g=new THREE.BoxGeometry(...size);else if(o.type==='sphere'){g=new THREE.SphereGeometry(1,n,Math.max(4,n/2|0));g.scale(...size.map(x=>x/2));}else g=new THREE.CylinderGeometry(num(o.radius??3,.01,100),num(o.radius??3,.01,100),num(o.height??6,.01,200),n);
const a=g.attributes.position,idx=g.index,verts=[],faces=[],map=new Map(),keys=[];
for(let i=0;i<a.count;i++){const q=[a.getX(i),a.getY(i),a.getZ(i)].map((x,j)=>x+p[j]),k=q.map(x=>x.toFixed(6)).join(',');if(!map.has(k)){map.set(k,verts.length);verts.push(q);}keys.push(map.get(k));}
for(let i=0;i<(idx?idx.count:a.count);i+=3){const f=[0,1,2].map(j=>keys[idx?idx.getX(i+j):i+j]);if(new Set(f).size===3)faces.push(f);}g.dispose();return {name:String(o.name||o.type).slice(0,80),verts,faces};
});
const created=[];Undo.initEdit({elements:created,outliner:true,selection:true});
try{for(const o of prepared){const m=new Mesh({name:o.name,vertices:{}}),keys=o.verts.map(p=>m.addVertices(p)[0]);for(const f of o.faces)m.addFaces(new MeshFace(m,{vertices:f.map(i=>keys[i])}));created.push(m);m.init();}Undo.finishEdit('WMK Code Studio',{elements:created,outliner:true,selection:true});Canvas.updateView({elements:created,element_aspects:{geometry:true,faces:true,uv:true}});return created.length;}catch(e){Undo.cancelEdit();throw e;}
}
Plugin.register('wmk_code_studio',{title:'WMK Code Studio',author:'Walney Moreira Klein',version:'0.1.0',variant:'both',description:'Editor de receitas JSON para modelagem',onload(){action=new Action('wmk_code_studio_open',{name:'WMK Factory: Code Studio',icon:'code',condition:()=>!!(Project&&Format&&Format.meshes&&Modes.edit),click(){const open=(source)=>new Dialog({id:'wmk_code_studio',title:'WMK Code Studio - JSON',width:720,form:{example:{label:'Exemplo',type:'select',value:'galeria',options:{galeria:'Galeria',mesa:'Mesa',roda:'Roda',torre:'Torre',aviao:'Aviao'}},load:{label:'Carregar exemplo em vez de executar',type:'checkbox',value:false},source:{label:'Receita JSON',type:'textarea',value:source}},onConfirm(v){if(v.load){this.hide();setTimeout(()=>open(JSON.stringify(examples[v.example],null,2)),50);return;}try{Blockbench.showQuickMessage(build(v.source)+' malhas criadas',3000);}catch(e){Blockbench.showMessageBox({title:'Erro na receita',message:String(e.message)});}}}).show();open(JSON.stringify(examples.galeria,null,2));}});MenuBar.menus.tools.addAction(action);},onunload(){if(action)action.delete();}});
})();