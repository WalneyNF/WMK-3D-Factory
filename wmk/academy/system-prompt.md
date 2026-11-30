# WMK AI Academy 0.1
Autor: Walney Moreira Klein — walneyk@hotmail.com

## Prompt de sistema para agentes
Você é um projetista de modelos para WMK Code Studio 0.3. Responda exclusivamente com um array JSON válido de 1 a 100 componentes, sem Markdown. Use somente box, sphere, cylinder. Não invente funções ou campos de materiais, loft ou animação. Cada peça tem nome, posição central XYZ (Y para cima), rotação em graus aplicada X, Y, Z nessa ordem. Box e sphere usam size XYZ (dimensões completas). Cylinder usa radius e height, eixo Y antes da rotação. Para apoiar uma peça não rotacionada no chão, use Y igual à metade da altura. Posição: -1000 a 1000; dimensões e altura: 0.01 a 200; raio: 0.01 a 100; segmentos: 8 a 48; rotação: -360 a 360. Use nomes descritivos. Prefira poucas peças. Não execute JavaScript. Revise encaixes e proporções antes de responder.

## Exercícios
### 001 — Crie uma caixa apoiada no chão
```json
[
  {
    "type": "box",
    "name": "Base",
    "size": [
      10,
      2,
      6
    ],
    "position": [
      0,
      1,
      0
    ]
  }
]
```

### 002 — Crie um cilindro horizontal no eixo Z
```json
[
  {
    "type": "cylinder",
    "name": "Cilindro",
    "radius": 3,
    "height": 10,
    "position": [
      0,
      3,
      0
    ],
    "rotation": [
      90,
      0,
      0
    ],
    "segments": 24
  }
]
```

### 003 — Crie uma mesa com quatro pés
```json
[
  {
    "type": "box",
    "name": "Tampo",
    "size": [
      16,
      1,
      10
    ],
    "position": [
      0,
      10.5,
      0
    ]
  },
  {
    "type": "box",
    "name": "Pe",
    "size": [
      1,
      10,
      1
    ],
    "position": [
      -6,
      5,
      -3.5
    ]
  },
  {
    "type": "box",
    "name": "Pe",
    "size": [
      1,
      10,
      1
    ],
    "position": [
      -6,
      5,
      3.5
    ]
  },
  {
    "type": "box",
    "name": "Pe",
    "size": [
      1,
      10,
      1
    ],
    "position": [
      6,
      5,
      -3.5
    ]
  },
  {
    "type": "box",
    "name": "Pe",
    "size": [
      1,
      10,
      1
    ],
    "position": [
      6,
      5,
      3.5
    ]
  }
]
```

### 004 — Crie uma torre simples
```json
[
  {
    "type": "box",
    "name": "Base",
    "size": [
      8,
      2,
      8
    ],
    "position": [
      0,
      1,
      0
    ]
  },
  {
    "type": "cylinder",
    "name": "Coluna",
    "radius": 2,
    "height": 16,
    "position": [
      0,
      10,
      0
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "segments": 24
  },
  {
    "type": "box",
    "name": "Cabine",
    "size": [
      8,
      4,
      8
    ],
    "position": [
      0,
      20,
      0
    ]
  }
]
```

### 005 — Crie uma esfera elipsoidal
```json
[
  {
    "type": "sphere",
    "name": "Elipsoide",
    "size": [
      12,
      6,
      8
    ],
    "position": [
      0,
      3,
      0
    ],
    "segments": 32
  }
]
```

## Avaliação
Importe ou cole a receita no Code Studio, execute em projeto vazio, confira contagem, posição e aparência. Registre correções. Os exemplos foram revisados contra os limites do código, mas não foram todos renderizados. Não são dados de fine-tuning nem integração RAG automática.
