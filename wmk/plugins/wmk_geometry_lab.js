/*
 * WMK Geometry Lab - Loft 0.1.0
 * Plugin independente para Blockbench 5.x.
 * Copyright (c) 2026 Walney Moreira Klein
 * Licença MIT para este arquivo (não altera a GPL do Blockbench).
 */
(() => {
  'use strict';
  let action;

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
    const sections = [];
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1);
      const envelope = Math.pow(Math.sin(Math.PI * t), 0.55);
      sections.push({
        x: (t - 0.5) * length,
        ry: Math.max(0.015, envelope) * height / 2,
        rz: Math.max(0.015, envelope) * width / 2
      });
    }

    const created = [];
    Undo.initEdit({elements: created, outliner: true, selection: true});
    try {
      const mesh = new Mesh({name: 'WMK Loft - Fuselagem', vertices: {}});
      const levels = [];
      for (const s of sections) {
        const keys = [];
        for (let j = 0; j < segments; j++) {
          const angle = 2 * Math.PI * j / segments;
          keys.push(...mesh.addVertices([
            s.x,
            Math.sin(angle) * s.ry,
            Math.cos(angle) * s.rz
          ]));
        }
        levels.push(keys);
      }
      for (let i = 0; i < levels.length - 1; i++) {
        for (let j = 0; j < segments; j++) {
          const n = (j + 1) % segments;
          mesh.addFaces(new MeshFace(mesh, {
            vertices: [levels[i][j], levels[i][n], levels[i + 1][n], levels[i + 1][j]]
          }));
        }
      }

      // Fechar extremidades com triângulos para exportação consistente.
      const front = mesh.addVertices([sections[0].x, 0, 0])[0];
      const back = mesh.addVertices([sections[sections.length - 1].x, 0, 0])[0];
      for (let j = 0; j < segments; j++) {
        const n = (j + 1) % segments;
        mesh.addFaces(new MeshFace(mesh, {vertices: [front, levels[0][n], levels[0][j]]}));
        mesh.addFaces(new MeshFace(mesh, {
          vertices: [back, levels[levels.length - 1][j], levels[levels.length - 1][n]]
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
    version: '0.1.0',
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
              length: {label: 'Comprimento (unidades)', type: 'number', value: 32, min: 1, max: 200},
              width: {label: 'Largura (unidades)', type: 'number', value: 14, min: 1, max: 100},
              height: {label: 'Altura (unidades)', type: 'number', value: 16, min: 1, max: 100},
              segments: {label: 'Lados da seção', type: 'number', value: 16, min: 3, max: 64, step: 1},
              rings: {label: 'Número de seções', type: 'number', value: 9, min: 3, max: 32, step: 1}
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
