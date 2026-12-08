# Guanabara — Mundo do Crime | V1.1 — Expansão urbana
Protótipo independente de cidade 3D inspirado no Rio de Janeiro, Three.js r180. Mapa fictício de 1.632 × 1.632 m (2,663424 km² incluindo o oceano), 289 setores de 96 m, até 25 ativos. A V0.3 substitui o terreno plano e a malha urbana repetitiva da V0.2. Agora possui exploração a pé e direção de um veículo procedural, ainda não é um jogo completo.

## V1.1 — expansão urbana
A Praça das Mangueiras fica a oeste e o Largo dos Arcos da Maré fica ao sul. Ambos aparecem no minimapa e no seletor de destinos. Novas passagens pavimentadas ligam os lotes nos morros. A orla recebeu nove quiosques e o mercado central ganhou prateleiras abastecidas. Postes, letreiros e balcões acompanham o ciclo dia/noite. O brilho no pavimento usa uma textura compartilhada nos setores próximos. O limite de setores ativos continua em 25.

## Executar
Extraia o ZIP, entre na pasta que contém `index.html`, execute `py -m http.server 8000` (ou `python -m http.server 8000`) e abra http://localhost:8000 no Chrome/Edge. Necessita WebGL2 e acesso à CDN do Three.js; não use file://. WASD/setas deslocam ou dirigem, Q/X ou mouse (clique na tela para capturar, Esc libera) giram a câmera a pé, Shift corre, Espaço salta ou freia, E entra/sai do carro. O personagem inicia perto de um carro azul no centro. Clique no minimapa para escolher um destino; botão direito limpa. HUD apresenta distrito, FPS, draw calls, triângulos, setor/fila/LOD, geometrias e qualidade. Botões de qualidade, LOD e agrupamento permitem comparar perfis; o agrupamento de faixas de rua permanece ativo independentemente do botão de lotes de edifícios/objetos.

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

## V0.5 — cidade viva
- Grafo direcionado com 422 faixas de trânsito e 420 percursos de pedestres, derivados da rede viária anterior e validados por amostras de colisão e inclinação. Trânsito segue a mão direita; pedestres circulam por faixas laterais e conectores de cruzamento. A avenida costeira usa amostras curvas.
- Cinco tipos de veículos procedurais: sedan, táxi, moto, ônibus e caminhão. Carros estacionados são gerados nas vias largas fora da faixa principal. Apenas o carro azul original pode ser dirigido pelo jogador.
- 114 cruzamentos candidatos a controle por fase; sinais visuais locais de duas fases (vermelho/verde e intervalo de ambos vermelhos), 24 segundos por ciclo. NPCs freiam diante do vermelho, veículos e pedestres; colisão aproximada por cápsulas. Não há mudança de faixa, ultrapassagem, preferência detalhada, multas, ferimentos, animação de reação humana ou física de impactos. Congestionamentos e bloqueios são possíveis. Não há semáforo exclusivo de pedestres.
- População automática acompanha perfil gráfico, ou selecione manualmente no botão População. Limites baixa/média/alta: 10/18/26 veículos em movimento, 14/26/40 pedestres e 3/5/7 carros estacionados. São tetos; a quantidade real depende de espaço e rotas disponíveis. Geração e remoção local com histerese, sem população global. Não há persistência das rotinas NPC fora da região.
- Simulação a 10 Hz com interpolação visual, pedestres distantes com menos peças e lotes de instâncias dinâmicas por setor e geometria, cores por instância, materiais compartilhados, atualização parcial dos buffers e sem sombras individuais de NPC. Painel mostra contagens e mapa exibe trânsito.
- `node --test tests/*.test.mjs`: 27 testes (19 anteriores + 8 novos de população). Sintaxe JS/MJS validada. Não houve teste gráfico porque a CDN do Three.js não resolve no ambiente. A lógica foi testada, mas cruzamentos, alinhamento com calçadas, animações, modelos e desempenho precisam de verificação em WebGL real. Não publicado no GitHub.

## V0.6 — economia e estabelecimentos
- Saldo inicial de R$ 2.500, carteira em reais, energia, inventário de até 20 lanches, estado do carro, propriedades e contador de entregas. Corrida consome energia; alimentação recupera. A pé, aproxime-se dos marcadores verdes e use F para abrir/fechar o menu; G usa um lanche. O menu de GPS permite selecionar um dos oito estabelecimentos. Marcador amarelo no minimapa indica o objetivo do trabalho. O GPS usa a rede anterior, termina no nó viário próximo e não necessariamente na porta.
- Mercado (R$ 25 por lanche), lanchonete (R$ 45 por refeição), oficina (R$ 8 por ponto de condição recuperado, carro precisa estar próximo), concessionária (troca pelo sedan esportivo por R$ 6.500), apartamento (R$ 9.000, descanso gratuito), garagem (R$ 3.500, guardar/retirar o único veículo), terminal e central de entregas. A troca muda cor e velocidade máxima do sedan existente; não adiciona outro modelo 3D. Impactos reduzem a condição e a velocidade máxima do carro. A garagem exige espaço livre para retirar o carro.
- Dois trabalhos repetíveis, entrega de mercadorias do mercado ao porto (R$ 380) e entrega expressa da central à orla (R$ 520). Aceite, colete a carga com o carro próximo, dirija ao destino, estacione, saia e use F para entregar. O pagamento exige a etapa correta, o veículo próximo e pelo menos 30 m dirigidos com a carga; a entrega não pode pagar duas vezes. Somente um trabalho ativo por vez.
- Salvamento local versionado via localStorage após transações, manualmente pelo botão Salvar, a cada 15 segundos de simulação e ao sair da página. Restaura saldo, inventário, propriedades, veículo, posições válidas, etapa do trabalho e distância dirigida; não persiste NPCs. Saves são locais ao navegador e à origem/porta, não sincronizam entre dispositivos. Limpar os dados do site apaga o progresso. Erros de acesso são tratados e exibidos no HUD.
- Os estabelecimentos funcionam como pontos de interação com menus; o mercado reutiliza a loja aberta demonstrativa da V0.3. Os demais não possuem interiores 3D exclusivos nesta versão. Não há modelos novos, proprietários NPC, física detalhada de danos ou frota própria. Os oito marcadores reutilizam geometria/material e só ficam visíveis nas proximidades. Mantidas as otimizações existentes.
- `node --test tests/*.test.mjs`: 37 testes aprovados (27 anteriores e 10 novos de economia). Sintaxe de todos os módulos validada. Não houve validação visual WebGL devido à falha de DNS na CDN, nem benchmark real. Não publicado no GitHub.

## Próxima versão proposta
V0.7: polícia, sistema de procurado, perseguições e consequências. KTX2 real, HLOD, Meshopt/Draco e occlusion culling seguem pendentes.


## V0.7 — Polícia e perseguições (arcade)
- Patrulha local, viaturas e policiais procedurais, 0–5 estrelas persistidas no save anterior. Excesso de velocidade sustentado, sinal vermelho e impactos perigosos com o trânsito geram ocorrências com intervalo por tipo.
- Busca pela última posição avistada, reforços limitados a 3/5/7 agentes por perfil gráfico, redução gradual de estrelas sem avistamento, detenção quando parado próximo de um agente, multa limitada ao saldo e retorno à Delegacia Central. O carro permanece no local; o trabalho atual é preservado. Comércio indisponível durante a perseguição.
- IA em passos fixos de 100 ms, reaproveitamento do grafo viário, colisões simplificadas e teste de terreno, reaproveitamento de modelos policiais, sem sombras individuais; marcadores de polícia e delegacia no minimapa. As viaturas podem bloquear em ruas estreitas, não têm física realista nem sirene sonora. Não há helicóptero ou combate nesta versão.
- Testes: `node --test tests/*.test.mjs`. Novos casos de regras policiais em `tests/police.test.mjs`. O WebGL e a performance na GTX 1050 precisam de teste no navegador. Histórico acima conserva limitações das versões antigas.


## V0.8 — Combate arcade
- Vida e colete persistidos no save compatível; punhos (1), pistola fictícia (2), ataque (C ou clique após captura do mouse), mira horizontal (botão direito), recarga (R). Ataque somente a pé e fora de menus. Munição no mercado, tratamento e colete no Hospital Guanabara (GPS).
- Acertos abstratos em NPCs com verificação de obstáculos, incapacitação temporária sem gore, reação policial e dano por pressão policial/impactos. Atendimento automático ao perder vida; taxa limitada ao saldo e trabalho/propriedades preservados. Modelos procedurais, pose de ataque e feedback visual; sem áudio, mira vertical, sistema balístico ou combate veicular.
- Sem projéteis físicos, partículas ou modelos novos pesados; reutilização das geometrias e simulação de NPCs existente. Testes adicionais em tests/combat.test.mjs. WebGL e benchmark real ainda não validados.


## V0.9 — Campanha
Rafael “Rafa” Nascimento investiga o desaparecimento de seu irmão em cinco capítulos lineares com diálogos por texto, condução, perseguição policial, GPS, reputação e recompensas. Dois extras repetíveis: táxi e circuito cronometrado. J abre o diário e M confirma conversas/paradas. Detenção e hospital reiniciam a missão ativa, mantendo as anteriores. Save compatível. Sem cutscenes animadas, NPCs exclusivos, vozes ou adversários de corrida. Testes de lógica: tests/missions.test.mjs. Validação WebGL pendente.


## V1.0 — Consolidação do protótipo
Menu inicial e pausa real (P), HUD técnico recolhido, preferências persistentes de qualidade, população, sensibilidade, volume e clima. Dia/noite de 24 minutos de simulação, luz e neblina variáveis, chuva visual opcional e áudio sintético de motor/ambiente via Web Audio. Sem novos modelos ou texturas, sem luzes noturnas de rua dedicadas, áudio ainda simples e clima sem efeitos de aderência. Save anterior compatível; relógio salvo no mesmo estado. Não há remapeamento completo de controles, física veicular renovada ou garantia de 60 FPS. Testes de sessão em tests/session.test.mjs; renderização e benchmark real pendentes.
