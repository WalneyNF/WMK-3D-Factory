/*
 * WMK Geometry Lab - Loft 0.5.0
 * Plugin independente para Blockbench 5.x.
 * Copyright (c) 2026 Walney Moreira Klein
 * Licença MIT para este arquivo (não altera a GPL do Blockbench).
 */
(() => {
  'use strict';
  let action, aircraftAction;

  const presets = {
    cabin: [[0,.12,.18,-.18],[.12,.72,.78,-.04],[.30,1,1,0],[.58,.94,.95,0],[.80,.72,.70,-.08],[1,.22,.30,-.12]],
    aircraft: [[0,.08,.08,0],[.12,.72,.76,0],[.28,1,1,0],[.65,1,1,0],[.85,.65,.68,.05],[1,.06,.08,.12]],
    hull: [[0,.05,.15,.10],[.18,.72,.85,0],[.40,1,1,0],[.75,.92,.95,0],[1,.55,.75,0]],
    car: [[0,.75,.30,-.25],[.18,.98,.50,-.18],[.38,1,1,0],[.65,1,.95,0],[.85,.94,.48,-.20],[1,.72,.30,-.25]]
  };
  // Cada perfil: [posição normalizada, largura relativa, altura relativa, deslocamento Y relativo].
  function sample(profiles,t) {
    let i=0;
    while(i<profiles.length-2 && t>profiles[i+1][0]) i++;
    const a=profiles[i], b=profiles[i+1], u=(t-a[0])/(b[0]-a[0]);
    const s=u*u*(3-2*u);
    return [t,...a.slice(1).map((v,j)=>v+(b[j+1]-v)*s)];
  }
  function parseProfiles(values) {
    if(values.preset==='symmetric') return null;
    const p=values.preset==='custom'?JSON.parse(values.profiles):presets[values.preset];
    if(!Array.isArray(p)||p.length<2||p.length>32||p[0][0]!==0||p[p.length-1][0]!==1||
      p.some((r,i)=>!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[1]<=0||r[1]>3||r[2]<=0||r[2]>3||Math.abs(r[3])>2||(i>0&&r[0]<=p[i-1][0]))) throw Error('Perfis inválidos: use [posição, largura, altura, deslocamento Y], posições crescentes de 0 a 1.');
    return p;
  }
  function generateLoft(values) {
    if (!Project || !Format || !Format.meshes) {
      Blockbench.showQuickMessage('Abra um projeto Modelo Genérico antes de gerar a malha.', 3500);
      return;
    }
    const length = Number(values.length);
    const width = Number(values.width);
    const height = Number(values.height);
    const segments = Math.round(Number(values.segments));
    const rings = Math.round(Number(values.rings));
    if (![length, width, height].every(v => Number.isFinite(v) && v > 0) ||
        !Number.isFinite(segments) || segments < 3 || segments > 64 ||
        !Number.isFinite(rings) || rings < 3 || rings > 32) {
      Blockbench.showQuickMessage('Parâmetros inválidos. Verifique as dimensões e divisões.', 3500);
      return;
    }

    // Malha paramétrica ao longo do eixo X; Y é a vertical.
    // Variação suave de raio nos extremos (corpo tipo fuselagem).
    let profiles;
    try { profiles = parseProfiles(values); } catch(error) { Blockbench.showMessageBox({title:'WMK: perfis inválidos',message:String(error.message)}); return; }
    const sections = [];
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1);
      const envelope = Math.pow(Math.sin(Math.PI * t), 0.55);
      const p=profiles?sample(profiles,t):[t,Math.max(.015,envelope),Math.max(.015,envelope),0];
      sections.push({x:(t-.5)*length,ry:p[2]*height/2,rz:p[1]*width/2,y:p[3]*height});
    }

    const created = [];
    Undo.initEdit({elements: created, outliner: true, selection: true});
    try {
      const mesh = new Mesh({name: 'WMK Loft - '+values.preset, vertices: {}});
      const levels = [];
      for (const s of sections) {
        const keys = [];
        for (let j = 0; j < segments; j++) {
          const angle = 2 * Math.PI * j / segments;
          keys.push(...mesh.addVertices([
            s.x,
            s.y + Math.sin(angle) * s.ry,
            Math.cos(angle) * s.rz
          ]));
        }
        levels.push(keys);
      }
      for (let i = 0; i < levels.length - 1; i++) {
        for (let j = 0; j < segments; j++) {
          const n = (j + 1) % segments;
          mesh.addFaces(new MeshFace(mesh, {
            vertices: [levels[i][j], levels[i + 1][j], levels[i + 1][n], levels[i][n]],
            uv: {[levels[i][j]]:[16*i/(rings-1),16*j/segments],[levels[i+1][j]]:[16*(i+1)/(rings-1),16*j/segments],[levels[i+1][n]]:[16*(i+1)/(rings-1),16*(j+1)/segments],[levels[i][n]]:[16*i/(rings-1),16*(j+1)/segments]}
          }));
        }
      }

      // Fechar extremidades com triângulos para exportação consistente.
      const front = mesh.addVertices([sections[0].x, sections[0].y, 0])[0];
      const back = mesh.addVertices([sections[sections.length - 1].x, sections[sections.length - 1].y, 0])[0];
      for (let j = 0; j < segments; j++) {
        const n = (j + 1) % segments;
        mesh.addFaces(new MeshFace(mesh, {vertices: [front, levels[0][j], levels[0][n]]}));
        mesh.addFaces(new MeshFace(mesh, {
          vertices: [back, levels[levels.length - 1][n], levels[levels.length - 1][j]]
        }));
      }
      created.push(mesh);
      mesh.init();
      unselectAllElements();
      mesh.select();
      Undo.finishEdit('WMK: gerar malha Loft');
      Canvas.updateView({elements: created, selection: true,
        element_aspects: {geometry: true, faces: true, uv: true}});
      Blockbench.showQuickMessage('WMK Loft: malha gerada com sucesso!', 2500);
    } catch (error) {
      console.error('[WMK Geometry Lab]', error);
      Undo.cancelEdit();
      Blockbench.showMessageBox({
        title: 'WMK Geometry Lab - erro',
        message: String(error.message || error)
      });
    }
  }

  // Montagem low-poly: dimensões artísticas em unidades do editor.
  function buildAircraft(v) {
    const created=[], textures=[], palette={blue:'#247db9',red:'#b92e35',white:'#e8edf2',yellow:'#e7b82e',black:'#303842'};
    const materials={};
    const material=(key,color)=>{
      if(materials[key])return materials[key];
      const canvas=document.createElement('canvas');canvas.width=canvas.height=16;
      const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,16,16);
      const tex=new Texture({name:'WMK R22 - '+key+'.png'}).fromDataURL(canvas.toDataURL('image/png')).add(false);
      textures.push(tex);return materials[key]=tex;
    };
    const scale=Number(v.scale);
    if(!Number.isFinite(scale)||scale<=0||scale>5) return;
    const n=Number(v.detail);
    if(![12,20,32].includes(n)) return;
    const add=(name,verts,faces)=>{
      const mesh=new Mesh({name,vertices:{}});
      const keys=verts.map(p=>mesh.addVertices(p.map(x=>x*scale))[0]);
      const glass=/parabrisas|janela/.test(name), blade=/pa principal|rotor traseiro [AB]/.test(name), metal=/esqui|suporte|mastro|cubo rotor|eixo rotor/.test(name);
      const tex=v.paintEnabled===false?null:glass?material('vidro fumê','#19384a'):blade?material('pas','#252b32'):metal?material('metal','#a7b2bc'):material('pintura',palette[v.paint]||palette.blue);
      faces.forEach(face=>{
        const vertices=face.map(i=>keys[i]), uv={};
        vertices.forEach((k,j)=>uv[k]=[[1,1],[15,1],[15,15],[1,15]][j]);
        mesh.addFaces(new MeshFace(mesh,{vertices,uv,...(tex?{texture:tex.uuid}:{})}));
      });
      created.push(mesh);mesh.init();return mesh;
    };
    const tube=(name,path,sides=n)=>{
      const verts=[],faces=[];
      path.forEach((p,i)=>{
        const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
        const t=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        const ref=Math.abs(t.y)>.95?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0);
        const u=new THREE.Vector3().crossVectors(ref,t).normalize(),w=new THREE.Vector3().crossVectors(t,u);
        for(let j=0;j<sides;j++){const q=2*Math.PI*j/sides;verts.push([p[0]+u.x*p[3]*Math.cos(q)+w.x*p[4]*Math.sin(q),p[1]+u.y*p[3]*Math.cos(q)+w.y*p[4]*Math.sin(q),p[2]+u.z*p[3]*Math.cos(q)+w.z*p[4]*Math.sin(q)]);}
      });
      for(let i=0;i<path.length-1;i++)for(let j=0;j<sides;j++){const k=(j+1)%sides;faces.push([i*sides+j,i*sides+k,(i+1)*sides+k,(i+1)*sides+j]);}
      for(const i of [0,path.length-1]){const p=path[i],k=verts.length;verts.push(p.slice(0,3));for(let j=0;j<sides;j++)faces.push(i===0?[k,i*sides+(j+1)%sides,i*sides+j]:[k,i*sides+j,i*sides+(j+1)%sides]);}
      return add(name,verts,faces);
    };
    const box=(name,x,y,z,a,b,d)=>add(name,[[x-a,y-b,z-d],[x+a,y-b,z-d],[x+a,y+b,z-d],[x-a,y+b,z-d],[x-a,y-b,z+d],[x+a,y-b,z+d],[x+a,y+b,z+d],[x-a,y+b,z+d]],[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);
    Undo.initEdit({elements:created,textures,outliner:true,selection:true});
    try{
      const profiles=[[-16,9,.6,.8],[-14,10,3.5,3.8],[-11,11,5.8,6.4],[-7,12,7,7.7],[-3,12,7.5,8],[1,12,7.5,7.8],[5,11,6.7,6.8],[8,10,5,4.8],[11,9,2.5,2.5]];
      const at=x=>{let i=0;while(i<profiles.length-2&&x>profiles[i+1][0])i++;const a=profiles[i],b=profiles[i+1],t=(x-a[0])/(b[0]-a[0]);return [x,...a.slice(1).map((q,j)=>q+(b[j+1]-q)*t)];};
      const point=(x,a,offset=0)=>{const p=at(x);return [x,p[1]+(p[3]+offset)*Math.sin(a),(p[2]+offset)*Math.cos(a)];};
      const patch=(name,x0,x1,a0,a1,rows,cols,offset=.08)=>{const verts=[],faces=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)verts.push(point(x0+(x1-x0)*i/rows,a0+(a1-a0)*j/cols,offset));for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const k=i*(cols+1)+j;faces.push([k,k+cols+1,k+cols+2,k+1]);}return add(name,verts,faces);};
      if(v.legacy){tube('R22 - cabine',[[-16,9,0,1,1],[-13,10,0,5,4],[-8,12,0,7,8],[0,12,0,7.5,8],[7,10,0,6,6],[11,9,0,3,3]]);}else{
      tube('R22 - cabine',Array.from({length:25},(_,i)=>{const p=at(-16+27*i/24);return [p[0],p[1],0,p[2],p[3]];}));
      patch('R22 - parabrisas direito',-14,-4,.15,1.48,12,10,.22);
      patch('R22 - parabrisas esquerdo',-14,-4,1.66,2.99,12,10,.22);
      patch('R22 - janela direita',-3.5,4,.12,1.05,10,8,.22);
      patch('R22 - janela esquerda',-3.5,4,2.09,3.02,10,8,.22);
      patch('R22 - porta direita',-3.5,5,-.9,.08,10,8,.18);
      patch('R22 - porta esquerda',-3.5,5,3.06,4.04,10,8,.18);
      tube('R22 - coluna central',Array.from({length:12},(_,i)=>[...point(-14+10*i/11,Math.PI/2,.35),.16,.16]),8);
      tube('R22 - cubo rotor',[[0,24.7,0,1.25,1.25],[0,25.7,0,1.25,1.25]],12);
      }
      tube('R22 - cauda',[[8,12,0,2.2,2.2],[20,13,0,1.6,1.6],[39,15,0,.7,.7]]);
      tube('R22 - mastro',[[0,18,0,.9,.9],[0,25,0,.65,.65]],12);
      box('R22 - pa principal A',18,25,0,18,.22,1.15);
      box('R22 - pa principal B',-18,25,0,18,.22,1.15);
      box('R22 - estabilizador vertical',38,18,0,2.1,4,.4);
      box('R22 - estabilizador horizontal',30,14,0,2,.3,5);
      tube('R22 - eixo rotor traseiro',[[39,15,-1],[39,15,2]].map(p=>[...p,.5,.5]),12);
      box('R22 - rotor traseiro A',39,18,2, .45,3,.18);
      box('R22 - rotor traseiro B',39,12,2, .45,3,.18);
      for(const z of [-8,8]){
        tube('R22 - esqui '+z,[[-17,3,z,.48,.48],[-14,1,z,.48,.48],[11,1,z,.48,.48]],12);
        for(const x of [-8,6])tube('R22 - suporte '+x+' '+z,[[x,7,z*.55,.42,.42],[x,1,z,.42,.42]],12);
      }
      unselectAllElements();created[0].select();
      Undo.finishEdit('WMK: montar R22 experimental',{elements:created,textures,outliner:true,selection:true});
      Canvas.updateView({elements:created,selection:true,element_aspects:{geometry:true,faces:true,uv:true}});
      Blockbench.showQuickMessage('R22 experimental: '+created.length+' componentes',3000);
    }catch(e){console.error(e);Undo.cancelEdit();Blockbench.showMessageBox({title:'WMK Aircraft',message:String(e.message||e)});}
  }

  Plugin.register('wmk_geometry_lab', {
    title: 'WMK Geometry Lab',
    author: 'Walney Moreira Klein',
    description: 'Geradores paramétricos de malhas para o WMK 3D Factory.',
    icon: 'fa-gem',
    version: '0.5.0',
    min_version: '5.0.0',
    variant: 'both',
    onload() {
      action = new Action('wmk_loft_generate', {
        name: 'WMK Factory: Gerar Loft',
        description: 'Criar uma fuselagem por seções transversais',
        icon: 'fa-gem',
        condition: () => !!(Project && Format && Format.meshes && Modes.edit),
        click() {
          new Dialog({
            id: 'wmk_loft_parameters',
            title: 'WMK Geometry Lab - Gerador Loft',
            form: {
              preset: {label:'Formato',type:'select',value:'cabin',options:{cabin:'Cabine de helicóptero',aircraft:'Fuselagem de avião',hull:'Casco experimental',car:'Carroceria experimental',symmetric:'Simétrico original',custom:'Perfis JSON personalizados'}},
              profiles: {label:'Perfis JSON [posição, largura, altura, Y]',type:'textarea',value:JSON.stringify(presets.cabin),condition:({preset})=>preset==='custom'},
              length: {label: 'Comprimento (unidades)', type: 'number', value: 32, min: 1, max: 200},
              width: {label: 'Largura (unidades)', type: 'number', value: 14, min: 1, max: 100},
              height: {label: 'Altura (unidades)', type: 'number', value: 16, min: 1, max: 100},
              segments: {label: 'Lados da seção', type: 'number', value: 16, min: 3, max: 64, step: 1},
              rings: {label: 'Número de seções', type: 'number', value: 24, min: 3, max: 32, step: 1}
            },
            onConfirm(result) { generateLoft(result); }
          }).show();
        }
      });
      MenuBar.menus.tools.addAction(action);
      aircraftAction=new Action('wmk_r22_generate',{name:'WMK Factory: Gerar R22 experimental',icon:'flight',condition:()=>!!(Project&&Format&&Format.meshes&&Modes.edit),click(){new Dialog({id:'wmk_r22',title:'WMK Aircraft Studio - R22',form:{scale:{label:'Escala',type:'number',value:1,min:.1,max:5},paintEnabled:{label:'Aplicar texturas',type:'checkbox',value:true},paint:{label:'Pintura',type:'select',value:'blue',options:{blue:'Azul',red:'Vermelho',white:'Branco',yellow:'Amarelo',black:'Preto'}},legacy:{label:'Usar cabine original 0.3',type:'checkbox',value:false},detail:{label:'Resolução radial',type:'select',value:'20',options:{12:'Baixa',20:'Média',32:'Alta'}}},onConfirm:buildAircraft}).show();}});
      MenuBar.menus.tools.addAction(aircraftAction);
    },
    onunload() {
      if (aircraftAction) aircraftAction.delete();
      if (action) action.delete();
      action = undefined;
    }
  });
})();
