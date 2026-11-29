# WMK 3D Factory — Roadmap experimental

## Situação em 29/11/2026

- [x] Fork renomeado para \`WalneyNF/WMK-3D-Factory\` pelo mantenedor.
- [x] Confirmados Blockbench 5.2.3 e licença GPL-3.0-or-later.
- [x] Documentado o projeto WMK em português.
- [x] Adicionado plugin externo de teste com gerador Loft simples.
- [ ] Validar carregamento do plugin na interface web.
- [ ] Validar criação/edição de malha e desfazer.
- [ ] Testar exportação para glTF/GLB.
- [ ] Testar compilação Windows (Electron).
- [ ] Implementar gerador Sweep.
- [ ] Implementar gerador Revolve.
- [ ] Criar editor visual de perfis com referência ortográfica.
- [ ] Montar modelo experimental Robinson R22 em componentes.
- [ ] Importar o modelo no WMK Airport Tycoon.
- [ ] Otimizar LOD e materiais.
- [ ] Criar sistema de receitas JSON e biblioteca de peças.
- [ ] Criar laboratórios de veículos, barcos, edifícios e criaturas.
- [ ] Investigar integração IA baseada em receitas e validação de geometria.

## Arquitetura

A primeira etapa adota **plugins externos**, em vez de modificar o editor original. Essa estratégia minimiza regressões na interface e facilita atualização do núcleo Blockbench. A modelagem procedural produz malhas de verdade, não apenas imagens. O resultado visual e a performance precisam de testes práticos.

## Licenciamento

O núcleo permanece GPL-3.0-or-later. Os plugins independentes podem ter licença própria conforme a exceção publicada pelo Blockbench. Não substituir a licença principal por MIT.
