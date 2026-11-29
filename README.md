# WMK 3D Factory

![Logo WMK 3D Factory](assets/branding/wmk-3d-factory-logo.svg)


**Fábrica de modelos 3D para jogos — baseada no Blockbench.**

Este projeto é um fork do [Blockbench](https://github.com/JannisX11/blockbench), desenvolvido originalmente por **JannisX11 e colaboradores**. Nosso objetivo é acrescentar geradores paramétricos, biblioteca de componentes, receitas JSON, ferramentas de montagem e integração com jogos, sem perder os recursos originais de edição 3D, texturização e animação.

> **Estado atual:** WMK Geometry Lab 0.3.0 experimental. Loft 0.2 validado visualmente pelo mantenedor; montagem R22 0.3 publicada e aguardando teste no navegador.

## Primeiro plugin: WMK Geometry Lab

Arquivo: [wmk/plugins/wmk_geometry_lab.js](wmk/plugins/wmk_geometry_lab.js)

O laboratório contém o **Gerador Loft**, que constrói uma malha 3D editável conectando seções elípticas ao longo de um eixo. O formato inicial se assemelha a uma fuselagem simples e permite configurar comprimento, largura, altura, número de seções e lados. O Loft gera formas básicas. A versão 0.3 acrescenta uma montagem R22 experimental de peças independentes.

### Como experimentar no navegador

1. Abra o Blockbench (seu fork em execução local).
2. Crie um projeto em **Arquivo > Novo > Modelo Genérico**.
3. Abra **Arquivo > Extensões** (gerenciador de plugins) e procure a opção de carregar um plugin de um arquivo local. Alternativamente, a documentação oficial informa que é possível arrastar o arquivo JS para o Blockbench.
4. Baixe [wmk_geometry_lab.js](wmk/plugins/wmk_geometry_lab.js) do repositório usando **Raw > Salvar como**, preservando a extensão `.js`.
5. Carregue o plugin. Acesse **Ferramentas > WMK Factory: Gerar Loft**.
6. Configure parâmetros, confirme e edite a malha no viewport; teste Ctrl+Z para desfazer.
7. Salve o projeto no formato nativo `.bbmodel` antes de exportá-lo.

**Atenção:** o plugin foi baseado na API e no código-fonte do Blockbench 5.x, com Loft validado visualmente; a montagem R22 e a compilação Windows ainda precisam ser testadas. Se ocorrer algum erro no console, registre a mensagem para corrigirmos.

### Execução do projeto

Requer Node.js >= 20.

```powershell
git clone https://github.com/WalneyNF/WMK-3D-Factory.git
cd WMK-3D-Factory
npm install
npm run serve
```

Por padrão, o comando `npm run serve` disponibiliza o desenvolvimento web em **http://localhost:3000**. A porta pode mudar caso você esteja usando outro servidor. Para execução desktop (Electron), utilize `npm run dev`.

## Academia WMK — documentação em português

- [Manual completo de utilização](docs/manual.html)
- [Como criar plugins JavaScript](docs/plugins.html)
- [Aircraft Studio: R22 e matemática dos geradores](docs/aircraft.html)

## Gerar o primeiro helicóptero

Atualize o plugin local para 0.3.0. Em um Modelo Genérico vazio, abra **Tools → WMK Factory: Gerar R22 experimental**, selecione escala e resolução. A montagem é low-poly e ainda não tem vidros, texturas ou animações.

### Próximos passos

- Loft 0.2: perfis personalizados e editor de pontos de controle
- Sweep: curvas e tubos
- Revolve: superfícies de revolução
- Montagem paramétrica de peças
- Aircraft Studio: cabine, cauda, esquis e rotores
- Exportação e verificação de GLB no WMK Airport Tycoon
- Documentação de algoritmos e testes

Veja [docs/ROADMAP-WMK.md](docs/ROADMAP-WMK.md).

## Licenças e créditos

O **código original do Blockbench e suas modificações derivadas** continuam sob **GPL-3.0-or-later**, de acordo com [LICENSE.MD](LICENSE.MD). Mantenha os avisos autorais e distribua o código-fonte correspondente ao distribuir versões modificadas.

O README original do Blockbench declara uma exceção de licenciamento para **plugins e temas externos** que utilizam sua API. O plugin WMK independente em `wmk/plugins/wmk_geometry_lab.js` é disponibilizado sob **licença MIT**, não alterando a licença do núcleo. Confira os termos aplicáveis antes de redistribuir versões integradas.

- **Projeto original:** [Blockbench — JannisX11 e colaboradores](https://github.com/JannisX11/blockbench)
- **Desenvolvimento WMK:** Walney Moreira Klein — walneyk@hotmail.com
- **Licença do núcleo:** GPL-3.0-or-later
- **Licença do plugin externo WMK:** MIT
- **Referência de API:** https://www.blockbench.net/wiki/docs/plugin

Este fork não é um lançamento oficial do projeto Blockbench.


## WMK Component Lab 0.1.0

Novo plugin independente com nove experimentos: vaso, roda, garrafa, tubo, mola, engrenagem, asa, banco e esqui. Instale `wmk/plugins/wmk_component_lab.js` e abra Tools → WMK Factory: Component Lab. A galeria gera dez malhas. Sintaxe validada; teste visual pendente.

- [Manual e matemática do Component Lab](docs/component-lab.html)
- [Código do plugin](wmk/plugins/wmk_component_lab.js)
