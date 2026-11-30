<p align="center">
  <img src="assets/branding/wmk-3d-factory-logo.svg" alt="WMK 3D Factory" width="850">
</p>

# WMK 3D Factory

**Fábrica de modelos 3D para jogos, modelagem procedural, programação e inteligência artificial.**

Fork independente do [Blockbench](https://github.com/JannisX11/blockbench), criado por JannisX11 e colaboradores. O WMK amplia o editor original com laboratórios de geometria, receitas paramétricas e ferramentas de IA.

![Licença](https://img.shields.io/badge/núcleo-GPL--3.0-blue)
![Code Studio](https://img.shields.io/badge/Code%20Studio-0.5.0-00a8cc)
[![Testes WMK](https://github.com/WalneyNF/WMK-3D-Factory/actions/workflows/wmk-tests.yml/badge.svg)](https://github.com/WalneyNF/WMK-3D-Factory/actions/workflows/wmk-tests.yml)

## Galeria

As imagens abaixo pertencem à interface original do Blockbench, preservada neste fork. Não são capturas dos novos módulos WMK.

| Editor 3D | Imagens de referência |
| --- | --- |
| ![Editor original](content/front_page_app.png) | ![Referências](content/reference_images.png) |
| **Camadas de textura** | **Ferramentas de pintura** |
| ![Camadas](content/layer_groups.png) | ![Pincel](content/screen_space_brush.png) |

### Exemplos de geometria procedural WMK

![Ilustração dos geradores WMK](assets/branding/wmk-geometry-examples.svg)

*Ilustração didática dos algoritmos, não renderização capturada do programa.*

## Recursos

| Módulo | Descrição |
| --- | --- |
| Editor 3D | Malhas, edição visual, UV, texturas e animações do Blockbench |
| Code Studio 0.5 | Monaco local, schema JSON, autocomplete, importação e exportação de receitas |
| Geometry Lab | Loft e montagem experimental de helicóptero R22 |
| Component Lab | Vaso, roda, garrafa, tubo, mola, engrenagem, asa, banco e esqui |
| Geometry API | Box, sphere, cylinder, loft, sweep, revolve e extrude |
| AI Studio | Cadastro local de provedores e agentes; geração e envio de receitas ao editor |
| AI Academy | Instruções e exemplos para ensinar a linguagem aos agentes |
| Testes | 50 receitas (9 básicas e 41 variações paramétricas) e 2 casos inválidos |

## Instalação no Windows

Requisitos: Git, Node.js 20 ou superior e npm.

```powershell
git clone https://github.com/WalneyNF/WMK-3D-Factory.git
cd WMK-3D-Factory
npm install
npm run serve
```

Abra http://localhost:3000. Para desktop, use `npm run dev`.

Para atualizar uma instalação existente:

```powershell
git pull origin master
npm install
```

### Monaco e IA

Em outro terminal, na raiz do projeto:

```powershell
npm run wmk:ai
```

O servidor local usa http://127.0.0.1:8765 e fornece o Monaco instalado via npm, sem CDN durante o uso. Abra o editor web na porta 3000 ou 8000.

### Instalar os plugins

Crie um **Modelo Genérico**, em modo Edit. No gerenciador de plugins, carregue os arquivos locais:

- [WMK Code Studio](wmk/plugins/wmk_code_studio.js)
- [WMK Geometry Lab](wmk/plugins/wmk_geometry_lab.js)
- [WMK Component Lab](wmk/plugins/wmk_component_lab.js)

Abra o menu **Ferramentas / Tools** e selecione a ação WMK correspondente. Reinstale o plugin ao atualizar sua versão.

## Primeiro modelo por código

Cole no Code Studio e clique em Validar e Executar:

```json
[
  {
    "type": "loft",
    "name": "Cabine experimental",
    "sections": [[0,1,1],[3,4,3],[6,5,4],[10,2,2]],
    "segments": 24,
    "rotation": [0,0,90]
  }
]
```

As seções do Loft são [altura, raio X, raio Z]. A rotação orienta a cabine no eixo longitudinal. Salve o projeto em BBMODEL antes de exportar.

## Inteligência artificial

No Code Studio, abra **IA / Agentes**. Cadastre o provedor e o modelo, selecione um agente e descreva a peça. A AI Academy fornece as regras de geometria. Use **Enviar ao Monaco**, revise a receita e execute manualmente.

Provedores iniciais: Ollama, Groq, OpenAI e OpenRouter. As chaves devem permanecer em variáveis de ambiente; não publique segredos.

Exemplo Groq:

```powershell
$env:GROQ_API_KEY="SUA_CHAVE"
npm run wmk:ai
```

## Testes e estado do desenvolvimento

```powershell
npm run wmk:test
```

Acompanhe o [GitHub Actions](https://github.com/WalneyNF/WMK-3D-Factory/actions). O Code Studio 0.5 é experimental: a integração Monaco, os provedores, a exportação e a renderização dos novos exemplos ainda precisam de validação prática. O chat atual gera receitas individuais, sem histórico persistente.

## Documentação em português

- [Manual de utilização](docs/manual.html)
- [Code Studio, Monaco, API e IA](docs/code-studio.html)
- [Desenvolvimento de plugins](docs/plugins.html)
- [Aircraft Studio e R22](docs/aircraft.html)
- [Component Lab e matemática](docs/component-lab.html)
- [AI Academy](wmk/academy/system-prompt.md)
- [Roadmap](docs/ROADMAP-WMK.md)

## Créditos e licenciamento

**Desenvolvimento e manutenção WMK:** [Walney Moreira Klein](https://github.com/WalneyNF) — walneyk@hotmail.com.

**Projeto original:** [Blockbench](https://github.com/JannisX11/blockbench), JannisX11 (Jannis Tobias Petersen) e [colaboradores](https://github.com/JannisX11/blockbench/graphs/contributors).

O núcleo original e suas modificações derivadas permanecem sob [GPL-3.0-or-later](LICENSE.MD). A exceção de licenciamento do Blockbench para plugins e temas externos permite licenças independentes; o Geometry Lab externo foi disponibilizado sob MIT. Isso não altera a GPL do núcleo.

Referências: [Blockbench](https://www.blockbench.net/), [API de plugins](https://www.blockbench.net/wiki/docs/plugin), [Three.js](https://threejs.org/), [Monaco Editor](https://github.com/microsoft/monaco-editor).

Este fork é independente e não constitui um lançamento oficial do Blockbench.
