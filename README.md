# São Guanabara — V0.4 | Personagem, direção e GPS
Protótipo independente de cidade 3D inspirado no Rio de Janeiro, Three.js r180. Mapa fictício de 1.248 × 1.248 m (1,557504 km² incluindo o oceano), 169 setores de 96 m, até 25 ativos. A V0.3 substitui o terreno plano e a malha urbana repetitiva da V0.2. Agora possui exploração a pé e direção de um veículo procedural, ainda não é um jogo completo.

## Executar
Extraia o ZIP, entre na pasta `sao-guanabara-v03`, execute `py -m http.server 8000` (ou `python -m http.server 8000`) e abra http://localhost:8000 no Chrome/Edge. Necessita WebGL2 e acesso à CDN do Three.js; não use file://. WASD/setas deslocam ou dirigem, Q/X ou mouse (clique na tela para capturar, Esc libera) giram a câmera a pé, Shift corre, Espaço salta ou freia, E entra/sai do carro. O personagem inicia perto de um carro azul no centro. Clique no minimapa para escolher um destino; botão direito limpa. HUD apresenta distrito, FPS, draw calls, triângulos, setor/fila/LOD, geometrias e qualidade. Botões de qualidade, LOD e agrupamento permitem comparar perfis; o agrupamento de faixas de rua permanece ativo independentemente do botão de lotes de edifícios/objetos.

## V0.3 — cidade
- Litoral curvo contínuo, faixa de areia, oceano opaco, avenida costeira de 16 m, calçadão com padrão de ondas original e palmeiras.
- Relevo contínuo baseado em três colinas, com pico acima de 100 m, floresta e morros habitados. Casas baixas de cores variadas, fundações ajustadas à encosta e escadas decorativas. Centro com prédios mais altos; Vila do Samba com prédios baixos; Barra Imperial com prédios residenciais; Porto Santa Cruz com galpões e contêineres. Praia, orla, serra e oceano são classificados separadamente pelo HUD.
- Ruas locais de 9 m, vias principais de 13 m, calçadas e marcações, postes, semáforos e cercas. O sistema de ruas é procedural; não é uma reprodução de ruas reais, nem possui grafo de trânsito, cruzamentos validados ou colisões. Há um corte coberto experimental no morro (eixo z=-192, x aproximadamente -336 a -144), com paredes e cobertura. Não foi validada a travessia por veículos. Pontes ainda não implementadas.
- Loja demonstrativa sem teto em x=116,z=20, com mobiliário e paredes do atlas. Não há compra nem interação.

## Otimização mantida
- Streaming de até 25 setores, um job síncrono por frame, descarte dos recursos locais, prioridade de distância, histerese de LOD. Relevo usa malha de 24×24 células por setor em todos os LODs para evitar diferenças de altura nas bordas; sombras e objetos distantes usam perfis adaptativos.
- InstancedMesh em lotes de 256; agrupamento estático por material, sombra e setor com teto de 48.000 vértices não indexados. Faixas de rua agrupadas separadamente por material e setor. Nenhum lote global. Materiais e geometrias reutilizados. Texturas distantes de fachadas, copas reduzidas e redução de detalhes. O LOD ainda troca abruptamente.
- Atlas WebP existente, três novas texturas WebP para calçadão, asfalto e calçada (total ~20 KiB); mipmaps trilineares, anisotropia adaptativa 2/4/8; resolução e sombras adaptativas. KTX2/Basis continua opcional, sem arquivo codificado nesta entrega. Use `tools/encode_ktx2.py` com toktx instalado. `tools/generate_wave.py` gera as três texturas adicionais a partir do atlas e de um padrão matemático original.

## Testes e limitações
`node --test tests/*.test.mjs` — 12 testes aprovados: 6 de streaming e 6 de terreno, escala, costa, corte de túnel, distritos, lotes e fundações. A sintaxe de todos os módulos JS foi verificada. A CDN não resolveu DNS neste ambiente, portanto não houve execução WebGL nem inspeção visual. Não há benchmark de GPU, dados de FPS comprovados ou garantia de qualidade visual. Verificar costuras, inclinações, cruzamentos, túneis e materiais em navegador real. Não publicado no GitHub.

## V0.4 — jogabilidade
- Personagem procedural com caminhada, corrida, salto e animação básica de braços e pernas; câmera de terceira pessoa com aproximação contra obstáculos.
- Carro procedural dirigível, aceleração, marcha a ré, frenagem, direção e rotação de rodas. E entra até 3,8 m e sai somente em baixa velocidade, se houver espaço. Modelo e física arcade, não simulação.
- Colisões horizontais determinísticas com lotes de prédios, paredes e mobiliário da loja, contêineres e paredes do túnel; compartilhamento da regra de lotes entre renderização e física. Passos pequenos para evitar atravessar paredes, limite de mapa e litoral, restrição de inclinação. Colisores simplificados: árvores, postes, cercas, telhados, degraus e detalhes não têm colisão individual; sem natação, sem colisão 3D completa. Terreno de física analítico pode divergir levemente da malha visual.
- Minimapa com distrito, posição, direção, carro e destinos por clique; grafo de 120 nós e 211 ligações bidirecionais, rota de menor custo por Dijkstra, considerando obstáculos básicos e inclinação amostrada. Rotas são aproximadas, não há faixas, regras de trânsito nem validação visual dos cruzamentos; o trajeto exibido liga os nós por segmentos e não segue exatamente a curva costeira. Sem condução automática.
- HUD com velocímetro, dicas de interação, GPS e painel técnico anterior. Mantidos streaming de até 25 setores, LOD, atlas e agrupamento localizado.

## Testes V0.4
`node --test tests/*.test.mjs`: 19 aprovados (12 anteriores + 7 novos de gameplay e GPS). Sintaxe JS/MJS verificada. Não houve teste visual WebGL, nem benchmark de GTX 1050. Depende da CDN do Three.js; não publicado no GitHub.

## Próxima versão proposta
V0.5: trânsito e pedestres, semáforos funcionais, rotas e cruzamentos aprimorados, colisores de mobiliário urbano, estacionamento e mais veículos. KTX2 real, HLOD, Meshopt/Draco e occlusion culling seguem pendentes.
