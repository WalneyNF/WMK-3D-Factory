/*
 * WMK Geometry Lab - Loft 0.2.0
 * Plugin independente para Blockbench 5.x.
 * Copyright (c) 2026 Walney Moreira Klein
 * Licença MIT para este arquivo (não altera a GPL do Blockbench).
 */
(() => {
  'use strict';
  let action;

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

  Plugin.register('wmk_geometry_lab', {
    title: 'WMK Geometry Lab',
    author: 'Walney Moreira Klein',
    description: 'Geradores paramétricos de malhas para o WMK 3D Factory.',
    icon: 'fa-gem',
    version: '0.2.0',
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
    },
    onunload() {
      if (action) action.delete();
      action = undefined;
    }
  });
})();
