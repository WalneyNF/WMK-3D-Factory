// WMK Component Lab 0.1 — Walney Moreira Klein
(function(){
let action;
const TAU=2*Math.PI;
function generate(v){
const n=Math.round(Number(v.detail)),s=Number(v.scale);
if(![12,24,48].includes(n)||!Number.isFinite(s)||s<.1||s>5)return;
const created=[];
function mesh(name,p,f,offset=[0,0,0]){
const m=new Mesh({name,vertices:{}}),keys=p.map(q=>m.addVertices(q.map((x,i)=>(x+offset[i])*s))[0]);
f.forEach(face=>m.addFaces(new MeshFace(m,{vertices:face.map(i=>keys[i])})));
created.push(m);m.init();
}
function rings(name,rows,offset){
const p=rows.flat(),f=[],k=rows[0].length;
for(let i=0;i<rows.length-1;i++)for(let j=0;j<k;j++){let a=i*k+j,b=i*k+(j+1)%k;f.push([a,b,b+k,a+k]);}
for(const i of [0,rows.length-1]){let center=[0,0,0];rows[i].forEach(q=>q.forEach((x,j)=>center[j]+=x/k));let a=p.push(center)-1;for(let j=0;j<k;j++)f.push(i===0?[a,i*k+(j+1)%k,i*k+j]:[a,i*k+j,i*k+(j+1)%k]);}
mesh(name,p,f,offset);
}
function revolve(name,profile,o){rings(name,profile.map(([y,r])=>Array.from({length:n},(_,j)=>[r*Math.cos(TAU*j/n),y,-r*Math.sin(TAU*j/n)])),o);}
function sweep(name,path,r,o){rings(name,path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(),ref=Math.abs(t.y)>.95?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0),u=new THREE.Vector3().crossVectors(ref,t).normalize(),w=new THREE.Vector3().crossVectors(t,u);return Array.from({length:n},(_,j)=>{let q=TAU*j/n;return p.map((x,k)=>x+r*(u.getComponent(k)*Math.cos(q)+w.getComponent(k)*Math.sin(q)));});}),o);}
function extrude(name,outline,h,o){rings(name,[0,h].map(y=>outline.map(([x,z])=>[x,y,-z])),o);}
const tests={
vase:o=>revolve('WMK - vaso macico',[[0,3],[1,4],[4,5],[8,4],[12,2],[14,3]],o),
wheel:o=>revolve('WMK - roda',[[0,4],[.5,5],[2.5,5],[3,4]],o),
bottle:o=>revolve('WMK - garrafa',[[0,3],[1,3.5],[9,3.5],[12,1.3],[15,1.3]],o),
pipe:o=>sweep('WMK - tubo curvo',Array.from({length:17},(_,i)=>[6*Math.sin(i*Math.PI/32),6*(1-Math.cos(i*Math.PI/32)),0]),.8,o),
spring:o=>sweep('WMK - mola',Array.from({length:97},(_,i)=>[3*Math.cos(i*TAU/24),i/8,3*Math.sin(i*TAU/24)]),.35,o),
gear:o=>extrude('WMK - engrenagem ilustrativa',Array.from({length:48},(_,i)=>{let r=i%4<2?5:4;return [r*Math.cos(i*TAU/48),r*Math.sin(i*TAU/48)];}),2,o),
wing:o=>rings('WMK - asa simetrica',Array.from({length:8},(_,i)=>Array.from({length:n},(_,j)=>{let a=TAU*j/n,x=(1-Math.cos(a))/2,c=8-i*.65;return [x*c+i*.4,Math.sin(a)*Math.sqrt(Math.max(0,1-x))*.65*c/8,i*2];})),o),
seat:o=>{extrude('WMK - assento',[[-3,-3],[3,-3],[3,3],[-3,3]],1,o);extrude('WMK - encosto',[[-3,2],[3,2],[3,3],[-3,3]],7,o);},
skid:o=>sweep('WMK - esqui',[[-7,2,0],[-6,.5,0],[-4,0,0],[7,0,0]],.45,o)
};
Undo.initEdit({elements:created,outliner:true,selection:true});
try{if(v.kind==='all')Object.values(tests).forEach((fn,i)=>fn([(i%3)*24,0,Math.floor(i/3)*24]));else tests[v.kind]([0,0,0]);Undo.finishEdit('WMK Component Lab',{elements:created,outliner:true,selection:true});Canvas.updateView({elements:created,element_aspects:{geometry:true,faces:true,uv:true}});Blockbench.showQuickMessage(created.length+' malhas geradas',3000);}catch(e){console.error(e);Undo.cancelEdit();Blockbench.showMessageBox({title:'WMK Component Lab',message:String(e.message||e)});}
}
Plugin.register('wmk_component_lab',{title:'WMK Component Lab',author:'Walney Moreira Klein',description:'Laboratorio de primitivas procedurais',version:'0.1.0',min_version:'5.0.0',variant:'both',onload(){action=new Action('wmk_component_generate',{name:'WMK Factory: Component Lab',icon:'category',condition:()=>!!(Project&&Format&&Format.meshes&&Modes.edit),click(){new Dialog({id:'wmk_component_dialog',title:'WMK Component Lab',form:{kind:{label:'Experimento',type:'select',value:'all',options:{all:'Galeria completa',vase:'Vaso macico',wheel:'Roda',bottle:'Garrafa',pipe:'Tubo curvo',spring:'Mola',gear:'Engrenagem',wing:'Asa experimental',seat:'Banco',skid:'Esqui'}},scale:{label:'Escala',type:'number',value:1,min:.1,max:5},detail:{label:'Resolucao',type:'select',value:'24',options:{12:'Baixa',24:'Media',48:'Alta'}}},onConfirm:generate}).show();}});MenuBar.menus.tools.addAction(action);},onunload(){if(action)action.delete();}});
})();