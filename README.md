# Santa Watch 2026

Centro de vigilância fictício para acompanhar a passagem do Pai Natal por Matosinhos na noite de 24 para 25 de dezembro de 2026.

> **Nota:** toda a actividade, câmaras, alertas, trajectórias e deteções apresentadas são uma simulação narrativa. Não representam câmaras reais nem rastreamento em tempo real.

## Funcionalidades
- Interface de centro de operações com estética CCTV nocturna.
- Quatro postos fictícios: Praça Guilherme Pinto, Praia de Matosinhos, Porto de Leixões e Farol de Leça.
- Relógio e contagem decrescente com referência à hora de Portugal continental.
- Linha temporal determinística: a cena é calculada a partir da hora actual, incluindo a passagem da meia-noite.
- Modo de ensaio manual para percorrer os acontecimentos.
- Mapa Leaflet/OpenStreetMap com pontos de observação e rota narrativa.
- Layout adaptado a telemóvel e desktop.

## Desenvolvimento
Não é necessário processo de build. Abrir `index.html` através de um servidor HTTP local (por exemplo, `npx serve .`) para testar os módulos ES.

Executar testes:
```bash
npm test
```

## Publicação
Activar GitHub Pages em **Settings → Pages → Deploy from a branch**, escolhendo `main` e a pasta `/(root)`.

## Personalização
A sequência horária e as mensagens encontram-se em `js/timeline.js`; os locais e coordenadas aproximadas estão em `js/cameras.js`.


## Vídeos CCTV

Os vídeos são opcionais. Enquanto um vídeo não existir ou não puder ser reproduzido, a câmara mantém o cenário visual de reserva.

Coloca os ficheiros MP4 nesta pasta, usando exactamente estes nomes:

| Câmara | Ficheiro |
|---|---|
| PT-001 · Praça Guilherme Pinto | `assets/cameras/pt-001-praca.mp4` |
| PT-002 · Praia de Matosinhos | `assets/cameras/pt-002-praia.mp4` |
| PT-003 · Porto de Leixões | `assets/cameras/pt-003-porto.mp4` |
| PT-004 · Farol de Leça | `assets/cameras/pt-004-farol.mp4` |

Recomendações: MP4 com vídeo H.264, 16:9, 8–12 segundos, sem áudio, sem texto incorporado e com câmara fixa. A interface aplica os elementos CCTV (REC, data/hora, coordenadas e deteção) por cima do vídeo.
