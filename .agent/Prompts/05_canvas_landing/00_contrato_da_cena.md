# Contrato da cena

> Engenharia comum a todas as cenas. Cada arquivo de `cenas/` descreve **só** o que é dela: matéria, gesto, câmera, física e roteiro. O que está aqui não se repete lá.
> **Quem lê:** o agente que vai gerar a cena, antes do arquivo da cena.

---

## 1. A tese: a cena deixa o visitante fazer, não assistir

A cena pega o problema do negócio, dá a ele um corpo físico e põe a solução na mão de quem visita. Seis elementos, sempre:

| Elemento | O que é | Teste |
|---|---|---|
| **Objeto** | uma coisa do setor, que o público já viu ou tocou | dá para nomear em 1 segundo, sem legenda? |
| **Matéria** | do que ela é feita e como se comporta (pano, água, luz, peso) | o movimento vem da matéria ou de uma curva de animação? |
| **Tensão** | o que está errado ou prestes a dar errado | incomoda quem é do ramo? |
| **Gesto** | o que a mão faz | é um verbo concreto (puxar, girar, tirar), e não "clicar"? |
| **Virada** | a consequência do gesto | é visível sem som, sem texto e em 3 segundos? |
| **Prova** | onde o produto aparece como causa da virada | sem o produto, a virada aconteceria? (Produto que detecta em vez de evitar: a virada é ele revelando a falha) |

**Teste do espelho.** Troque o nome do produto pelo de um vizinho de outro setor. Se a cena continua fazendo sentido, ela é papel de parede: volte ao mapeamento.

**Lista do que já se viu demais.** Não entregue, nem como fundo: pontos ligados por linhas, globo com arcos, partículas em campo de ruído, ondas empilhadas, esferas em órbita, malha de arame em perspectiva, bolhas de gradiente, cubos flutuando.

**A cena é ilustração.** O texto em HTML carrega a mensagem inteira. Sem WebGL, sem JavaScript ou com movimento reduzido, perde-se o desenho e nada mais.

---

## 1.1 Direção de arte: um lugar, não um painel

O erro mais comum deste prompt é a cena sair correta e tímida: objetos pequenos, repetidos, com rótulos e barras em volta. Parece tela de sistema. Estas regras existem para impedir isso.

| Regra | Medida |
|---|---|
| **Um protagonista** | a caixa que envolve a silhueta de um único objeto ocupa de 35% a 70% da área visível do canvas, no quadro de cartaz. Todo o resto é menor, mais escuro ou cortado pela borda |
| **Perto, não longe** | na dúvida, aproxime. O objeto pode sangrar para fora da tela |
| **Uma coisa, não quatro iguais** | repetição só quando a quantidade É a história (fechamento, pilha, fileira) |
| **Luz com direção** | uma fonte, um lado claro, um escuro e uma sombra de contato. Pelo menos 6 degraus de tom entre o fundo e o brilho máximo, mesmo sem cor de marca |
| **Três planos** | algo na frente, o protagonista no meio, algo atrás. É o que transforma desenho em lugar |
| **Silhueta de ofício** | a forma tem a proporção real e 2 ou 3 detalhes que só quem usa conhece. Retângulo com rótulo não é objeto |
| **Interface fora do palco** | no hero, no máximo 3 controles visíveis além do CTA, da pausa e do tema. "Desfazer" e "Recomeçar" só aparecem depois do primeiro gesto e contam no limite. Sem porcentagem, sem barra, sem tabela, sem caixa em volta do objeto |
| **A interface do produto entra na prova** | o cartão aparece quando o produto age, não fica ligado desde o começo |
| **Título e cena se encostam** | o texto usa um vazio que a composição deixou para ele (céu, parede, mesa), e não uma coluna ao lado |

**Quatro testes, com captura de tela:**

1. **Miniatura.** Reduza a 160 px de largura. Ainda dá para dizer o que é?
2. **Olhos apertados.** Desfoque a captura. Sobra uma massa clara principal, ou vários retângulos do mesmo peso?
3. **Sem texto.** Esconda todo o HTML. A imagem ainda conta de que setor se trata?
4. **Cartaz.** Você imprimiria este quadro em A2? Se a resposta for "depois de um ajuste", faça o ajuste.

Reprovou em um, mude a composição antes de mexer em detalhe. Esboço sem marca é neutro na **cor**, nunca na composição.

---

## 2. Fases da história

```
causa ──▶ efeito ──▶ resposta ──▶ fim
a tensão   a virada    a prova       repouso e passa a vez
aparece    acontece    do produto
```

1. **O visitante pode ser a causa.** Sozinha, a cena faz o gesto por ele, com um cursor discreto mostrando onde. No primeiro toque real, ela entrega o controle.
2. **O efeito dispara por condição medida no mundo**, nunca por cronômetro: "o nível passou da marca", "a última peça encaixou", "o pulso chegou ao último destino". Assim a legenda nunca se adianta ao que se vê.
3. **Viagem tira o tempo da geometria:** `instante = espera + distância / velocidade`. Mudou o desenho, a história se reajusta.
4. **De 3 a 5 histórias por cena, cada uma com desenho próprio.** Se duas terminam no mesmo quadro, uma sobra.
5. **A resposta só existe se o produto faz aquilo.**

Constantes de partida para ritmo de leitura, a ajustar no olho:

```ts
LEAD_MS = 1100        // respiro para ler a causa antes de algo se mover
HOLD_MS = 2100        // tempo para ler o efeito
FADE_MS = 900
TAIL_MS = 1500        // silêncio antes da próxima história
CONDITION_TIMEOUT_MS = 9000   // se a condição não vier, a história termina sem legenda de efeito
```

Cena com muitos lugares (rede, frota, filiais) ainda declara o **alcance** da história: todos, só quem adere, só um, ou alguns escolhidos. Cubra pelo menos dois alcances diferentes.

---

## 3. Arquitetura em camadas

Separe por motivo de mudança. A coluna da direita é o que pode ser testado sem navegador.

| Arquivo | Responsabilidade | Puro? |
|---|---|---|
| `scene-world.ts` | estado inicial determinístico: objetos, medidas, limites | sim |
| `scene-sim.ts` | a física: `step(state, controls, dt)`, sem desenho e sem DOM | sim |
| `scene-stories.ts` | dados das histórias: controles no tempo e condição do efeito | sim |
| `scene-camera.ts` | enquadramentos, projeção, seleção pelo ponteiro | sim |
| `scene-marker.ts` | onde a legenda cabe sem cobrir texto | sim |
| `scene-palette.ts` | lê os tons dos tokens CSS, mistura claro e escuro | sim (leitor injetado) |
| `scene-meshes.ts` | malhas, instâncias e buffers (só WebGL2) | não |
| `scene-shaders.ts` | fontes GLSL, compilação, uniforms (só WebGL2) | não |
| `scene-renderer.ts` | recebe estado, desenha um quadro, devolve um relatório | não |
| `scene.component.ts` | laço, relógio, fases, legendas, ponteiro | não |
| `scene-turn.service.ts` | quem anima agora; pausa global | não |
| `scene-still.component.ts` | SVG estático | sim |

O limite de 5 instruções por método do repositório molda o renderizador: `frame()` chama `smooth → collect → paint → report`, e cada etapa chama funções com um só assunto. Não escreva um `draw()` de 200 linhas.

### 3.1 Interface pública (igual em todas as cenas)

```ts
type StoryPhase = 'cause' | 'effect' | 'response' | 'end';
type SceneState = 'loading' | 'ready' | 'failed';
type Controls = Readonly<Record<string, number>>;   // os controles declarados no arquivo da cena

interface Story {
  id: string;
  cause: string; effect: string; response?: string;  // legendas
  script: readonly { at: number; control: string; to: number; overMs: number }[]; // o gesto automático
  effectWhen: (world: SceneWorld) => boolean;         // condição medida no mundo
  card: { title: string; when: string; status: string };
}

interface SceneInputs {
  story: Story | null;        // null = mundo em repouso
  controls: Partial<Controls>;// o que os controles HTML pedem
  view: string;               // enquadramento nomeado
  focus: string | null;       // elemento para onde a legenda aponta
  amount: number | null;      // quantidade escolhida no fechamento
  interactive: boolean;
  captions: boolean;
  replay: number;             // incrementa para recomeçar a mesma história
}
interface SceneOutputs {
  phaseChange: StoryPhase;
  controlChange: { id: string; value: number };  // o gesto na cena, devolvido aos controles HTML
  storyEnd: void;
}
```

**Todo gesto vira um número.** Um conjunto de escolhas vira um controle de 0 a 1 por item. Arrastar o sol, girar a lente e apertar a seta do teclado mudam o mesmo `control`. É isso que dá teclado, toque, roteiro automático e teste sem escrever quatro vezes. Gesto de dois eixos são dois controles; gesto livre (riscar, despejar) oferece de 2 a 4 traçados prontos como alternativa.

Com esta interface **a mesma cena serve à página inteira**: hero com histórias, seção do meio com `view` mudando, fechamento com `amount`. O visitante reconhece o mundo e ele só é baixado uma vez.

### 3.2 O desenho devolve um relatório

O componente não calcula geometria. Ele recebe, a cada quadro:

```ts
interface FrameReport {
  hover: string | null;
  anchor: ScreenPoint;        // onde a haste da legenda termina
  tag: ScreenPoint | null;    // rótulo do elemento sob o ponteiro
  fade: number;
  settled: boolean;           // nada se move: o laço pode dormir
}
```

---

## 4. Mundo e simulação

**Determinismo**

- Gerador com semente fixa (`state = (state * 16807) % 2147483647`). `Math.random()` é proibido: a cena muda a cada carga, o SVG estático deixa de casar e o teste vira loteria.
- Composição à mão, textura por regra. O que carrega a imagem (5 a 20 elementos) é posicionado numa tabela; o miúdo é espalhado pela semente.
- Unidades de mundo abstratas, nunca pixels.

**Se a cena tem física**

- **Passo fixo com acumulador**, separado do desenho: `acc += min(dt, 0.1); while (acc >= H) { step(H); acc -= H; }` e interpolação do resto. Sem isso, 120 Hz e 60 Hz contam histórias diferentes.
- No máximo 8 passos por quadro. Passou disso, descarte o excesso: melhor ficar lento do que travar.
- **Dorme.** Energia abaixo do limite por 1 s: `settled = true`, e o laço para até a próxima mudança. Matéria parada não gasta bateria.
- Estado em `Float32Array` reaproveitado. `step` não aloca.
- Cada cena tem uma **grandeza que se conserva** (volume, comprimento, contagem, energia que só cai). É o teste mais barato e o que mais acha erro.
- O quadro de movimento reduzido e o SVG estático saem da **mesma simulação**, avançada fora da tela até a condição do efeito.
- Prefira função pura do tempo quando existir (`posição = f(T)`): voltar, pular e testar saem de graça.

**O que dá peso às coisas:** antecipação (algo se prepara antes de se mover), propagação (o movimento chega nas partes em instantes diferentes) e assentamento (para aos poucos, sem quicar). Os três saem da física. Se você está escolhendo curva de animação para um objeto, a física está faltando.

---

## 5. Escolha do renderizador

| Situação | Use |
|---|---|
| traço, recorte, corte lateral, até ~250 sólidos ou ~1.500 pontos | **Canvas 2D** |
| efeito por pixel (desfoque, retícula, líquido), malha deformável | **WebGL2**, com o trabalho no fragmento |
| milhares de sólidos, oclusão real entre faces, ou partículas aos milhares | **WebGL2** com instâncias |
| menos de ~40 elementos, com texto ou foco por teclado em cada um | **SVG + CSS**, sem canvas |
| desenho que não precisa reagir | **SVG estático** |

Medição de referência (notebook Apple M4, CPU limitada em 4×): 2.200 caixas em Canvas 2D custaram 31 ms por quadro; 3.328 caixas em WebGL2 instanciado custaram 0,4 ms. O teto de ~250 sólidos vem daí, por proporção. É estimativa: **meça no esboço antes de decidir**.

Biblioteca 3D só se a cena precisar de modelo importado, sombra projetada ou material físico. Para caixas, linhas, pontos e brilhos ela custa mais que a cena. Se adotar, confira a documentação da versão instalada e registre o peso em gzip.

Recursos recentes de plataforma (WebGPU, `OffscreenCanvas` em worker, animação ligada à rolagem em CSS): confira o Baseline na hora de gerar. Só entram como melhoria, nunca como requisito.

### 5.1 Receita WebGL2

- Uma chamada de desenho por malha: `drawArraysInstanced` com atributos por instância (posição, escala, estado, fase).
- Três programas bastam para quase tudo: **sólido** (instâncias), **linha** (fita com espessura mínima em pixel) e **brilho** (quad, deitado no chão ou virado para a câmera).
- Luz chapada, três tons por sólido (topo, lado esquerdo, lado direito) escolhidos pela normal. Dispensa iluminação e fica nítido.
- Algo que percorre uma linha é **um uniform** (`uDist`): cada vértice guarda a distância acumulada desde a origem, e o fragmento acende onde `aDist <= uDist`. Não se reenvia geometria por quadro.
- Névoa para a cor de fundo esconde o fim do mundo e tira a borda dura do canvas.
- Contexto com `antialias: true, alpha: false, powerPreference: 'low-power'`.
- Localize uniforms uma vez, na compilação. No laço, nada de `getError`, `getParameter`, `getUniformLocation` ou `readPixels`.
- `devicePixelRatio` limitado a 2.
- Só o que muda é reenviado: o vetor de estado por instância e a lista curta de brilhos. Reaproveite os `Float32Array`; nada de alocar arrays grandes a cada quadro.

### 5.2 Receita Canvas 2D

- Fundo estático num canvas fora da tela, redesenhado só ao mudar tamanho ou tema. No laço, copie o fundo e desenhe só o que se move.
- Agrupe por cor: um `beginPath()` por tom, não um por elemento.
- Ordene por profundidade uma vez; a ordem só muda se a câmera mudar.
- `setTransform(dpr, 0, 0, dpr, 0, 0)` depois de cada redimensionamento.
- Sem `shadowBlur` e sem `filter` no laço. Brilho é um sprite pré-desenhado.

---

## 6. Tempo e laço

1. **Um relógio só**, que para quando a cena para. Guarde o instante da pausa e desconte ao voltar: a história continua de onde estava.
2. **Toda suavização usa `dt`**: `k = 1 - Math.exp(-dt / tau)`. Nunca `valor += (alvo - valor) * 0.06` por quadro: numa tela de 120 Hz isso anda no dobro da velocidade. Limite `dt` a 100 ms para a volta de uma aba oculta não saltar.
3. O laço só roda quando **todas** valem: cena pronta, é a vez dela, não pausada, aba visível, sem movimento reduzido, não congelada e não `settled`.
4. Fora do laço, mudança de entrada agenda **um** quadro (`redraw` com trava), nunca reinicia o laço.
5. O laço roda fora da detecção de mudanças do framework. Signals são escritos só quando a fase muda, não a cada quadro. Posição de legenda vai direto ao `style.transform`.

### 6.1 Uma cena por vez

Um serviço registra todas as cenas com `IntersectionObserver` e dá a vez à mais visível (mínimo de 15% na tela). O contexto gráfico **nasce quando a vez chega**, não na montagem, e é liberado ao destruir (`WEBGL_lose_context`). Navegadores limitam o número de contextos vivos.

### 6.2 Governador

Meça a mediana do intervalo entre quadros em janelas de 30. Mediana acima de 40 ms em duas janelas seguidas: reduza a densidade (DPR 1, metade das partículas, grade menor). Se continuar, congele no quadro logo depois do efeito e marque `data-frozen`. Continue medindo enquanto o laço roda: um celular que esquenta fica lento no segundo minuto, não no primeiro segundo. Descarte a janela em que a aba voltou de oculta.

---

## 7. Câmera

```ts
interface CameraPreset { x; z; distance; pitch; yaw; sway; fogStart; fogRange }
```

- Enquadramentos nomeados, com transição suave entre eles.
- Deriva lenta (`sin(t / 16000) * sway`) para o mundo respirar. O visitante não deve notar que ela existe.
- O ponteiro inclina a câmera pouco: até ~8° na horizontal e ~2° na vertical.
- **A mesma função de projeção serve ao shader e às legendas.** Escreva uma vez em TypeScript, espelhe no GLSL e teste um ponto conhecido. Se divergirem, a legenda flutua.
- A origem da projeção fica fora do centro, deixando para o título o vazio previsto na composição (seção 1.1).
- Em tela estreita muda o enquadramento, não só a escala.
- Cena em corte ou de frente não tem órbita: os enquadramentos são recortes (posição e aproximação). Se aproximar não muda o que se entende, use um enquadramento só.
- Elemento fora do quadro continua na lista em HTML, e focar nele o traz para dentro.

---

## 8. Legendas e texto por cima

- Legenda é **DOM**, nunca `fillText`: respeita fonte, zoom e contraste.
- A cena tem `aria-hidden="true"`. Ao lado dela vai um parágrafo só para leitor de tela descrevendo o mundo e as histórias, e uma região `role="status"` que anuncia a história **só quando o visitante escolhe**, nunca na troca automática.
- **Zonas de exclusão:** todo bloco que a legenda não pode cobrir leva `data-scene-keepout="text|stage|below"`. O componente mede com `ResizeObserver`, não a cada quadro.
- A legenda fica acima do alvo com uma haste até ele. Sem espaço, desloca para o lado e a haste inclina. Se a haste cruzaria um texto ou o dispositivo, some a haste e fica a legenda.
- Em tela estreita a legenda é fixa no alto da cena e só a haste se move.
- O texto sobre a cena tem um véu da cor do fundo por trás (gradiente funcional). Contraste de 4.5:1 medido **sobre o quadro renderizado**, no pior momento da história, nos dois temas. Receita: esconda o texto, capture os 4 momentos, leia os pixels sob a caixa de cada texto e calcule contra o **pior** deles, não contra a média.

---

## 9. Interação

| Regra | Detalhe |
|---|---|
| **Automático cede ao visitante** | A cena toca sozinha até o primeiro clique, toque ou tecla. Depois disso nunca mais troca por conta própria. |
| **Espera quem está olhando** | Ponteiro ou foco sobre a interface do produto segura a troca automática. |
| **Nunca desfaz a ação do visitante** | Nem ao fim da história, nem ao voltar de outra seção. |
| **Duas mãos** | Escolher na cena atualiza a interface do produto; escolher na interface atualiza a cena. Um só estado para as duas. |
| **O canvas nunca é o único caminho** | Tudo que se faz com o ponteiro na cena existe também num controle HTML com teclado e nome acessível. |
| **Repetir recomeça** | Escolher de novo a história atual a reinicia, em vez de parecer quebrado. |
| **Toque não é hover** | Ignore `pointerType === 'touch'` no realce. `touch-action: pan-y pinch-zoom`: a cena nunca prende a rolagem. |
| **Gesto vertical no celular** | Gesto com componente vertical (arrastar, riscar, puxar) só vale numa alça HTML de 44 px com `touch-action: none`; fora dela, a cena rola. Sempre existe alternativa por toque (tocar para escolher, tocar para soltar) ou controle deslizante. Pinça é só no computador. |
| **Alvo generoso** | Seleção pelo elemento mais próximo em até 24 px do ponteiro, com 44 px nos controles HTML. |
| **O gesto se anuncia** | Antes do primeiro toque, um sinal mostra onde pegar e para onde mover. Some para sempre depois do primeiro uso. |
| **Errar faz parte** | O gesto errado tem uma consequência plausível e reversível, com "Desfazer". Sem erro possível, não há gesto, há botão. |

**Pausa.** Movimento automático com mais de 5 segundos ao lado de outro conteúdo exige um modo de pausar (WCAG 2.2.2, nível A), e `prefers-reduced-motion` sozinho não cumpre o critério. O botão "Pausar animação" fica **sempre visível**, não só no foco do teclado, e vale para todas as cenas.

**Movimento reduzido.** Nenhum laço. Mostre um quadro no ponto alto da história (logo depois do efeito). Trocar de história troca o quadro na hora. Escute a mudança da preferência: ela pode virar com a página aberta.

---

## 10. Cor

- Os tons da cena são custom properties derivadas dos tokens do produto: `--scene-{day|night}-{tom}`. O código lê com `getComputedStyle`; nenhum valor literal em TypeScript nem em GLSL.
- Tons mínimos: `bg`, `ground`, três tons de sólido (`top`, `left`, `right`), `line`, `accent` e `alert`. A cena pode somar tons próprios.
- Uma cor de destaque. O mundo em repouso é neutro; a cor da marca aparece **na virada** e em quem a provocou. Se ela está em tudo desde o começo, a virada não se vê.
- Estado de alerta usa a severidade do produto e nunca depende só de cor: acompanha forma ou texto.
- Claro e escuro são duas paletas, misturadas por um valor de 0 a 1 ao trocar o tema. O claro não é o escuro invertido: no claro o destaque precisa ser mais escuro para aparecer.
- **Sem identidade definida, pare e pergunte** (ver `DESIGN.md`) antes de `componentes` ou `pagina`. O esboço segue numa escala neutra sem matiz e avisa que está sem marca. Nunca escolha uma cor bonita.

---

## 11. Quadro estático (antes do JavaScript)

Gere um SVG por script, **com o mesmo mundo e a mesma câmera**, e versione o resultado. Pode simplificar o desenho (menos camadas, sem textura) para caber no limite; não pode mudar a composição. Ele aparece no HTML pré-renderizado, evita o vazio enquanto a cena carrega e é o destino final quando algo falha.

- Agrupe polígonos por tom em poucos `<path>`, com coordenadas inteiras. Até 30 KB sem compressão.
- As cores vêm de CSS por `data-tone`, então o SVG acompanha o tema.
- A cena entra por cima com transição de opacidade, sem deslocar o layout. **A primeira animação parte do quadro do SVG:** a cena desenha esse quadro, troca com o SVG sem diferença visível e volta ao começo da história com um movimento da própria física (as peças se levantam, o nível baixa, o pano solta). Nunca um corte seco do cartaz para a tensão.
- O script aceita `--check` e falha no CI quando o arquivo versionado está velho.

---

## 12. Carga e falha

- A cena fica num pedaço separado, carregado sob demanda (`@defer (on idle)` no topo, `@defer (on viewport)` abaixo).
- Estados no host: `data-state="loading|ready|failed"`, `data-phase`, `data-frozen`, `data-frame` (contador). São a interface dos testes.
- `webglcontextlost`: `preventDefault()`, passe a `failed` e mostre o SVG. Se vier `webglcontextrestored`, recrie os recursos uma vez.
- Sem o contexto do renderizador (WebGL2 ou 2D) ou com shader que não compila: `failed`, sem erro no console e sem espaço vazio. Ofereça `?force=failed` para testar.
- Em `failed`, os controles HTML continuam funcionando e o texto da história aparece completo.

---

## 13. Orçamentos

| Medida | Limite |
|---|---|
| CPU por quadro, p95, CPU limitada em 4× (só o tempo dentro do callback de `requestAnimationFrame`, mediana de 5 execuções de 300 quadros) | 4 ms |
| Pedaço da cena, gzip | 15 KB |
| Crescimento do JS inicial, gzip | 5 KB |
| SVG estático, sem comprimir | 30 KB |
| Deslocamento de layout causado pela cena | 0 |
| Scroll horizontal de 320 a 1920 px | nenhum |

Limitar a CPU não deixa a GPU mais lenta. Em Canvas 2D a rasterização pode sair do callback: se o tempo entre quadros passar de 20 ms com o callback dentro do limite, a cena está pesada mesmo assim e o governador deve agir. Navegador sem interface varia muito entre execuções: relate a faixa, não o melhor número. **Sem teste em celular real, o relatório diz que não houve teste em celular real.**

---

## 14. Verificação

**Unidade (sem navegador):** mundo igual em duas execuções; a grandeza conservada da cena; o "Teste próprio" do arquivo da cena; toda história chega à condição do efeito antes do limite; mesma história em 30, 60 e 120 Hz com o mesmo fim; projeção de pontos conhecidos; legenda não invade as zonas de exclusão; leitura de token ausente cai num tom neutro.

**Navegador (por atributo, nunca por tempo fixo):**

- [ ] chega a `data-state="ready"` e `data-frame` avança
- [ ] fase `effect` só aparece com a condição da história satisfeita
- [ ] o gesto funciona com ponteiro, toque e teclado, e os três mudam o mesmo controle
- [ ] em repouso, o contador de quadros para sozinho
- [ ] clique na cena muda a interface do produto, e o contrário
- [ ] depois da escolha do visitante, a história não troca sozinha
- [ ] pausar para o contador de quadros; continuar retoma do mesmo ponto
- [ ] movimento reduzido: contador parado, quadro do efeito, controles respondem
- [ ] sem contexto do renderizador (`?force=failed`): SVG visível, texto completo, console limpo
- [ ] com WebGL2: perda de contexto simulada com `WEBGL_lose_context`
- [ ] sem JavaScript: título, texto, CTA e SVG presentes
- [ ] 320, 390, 768, 1280 e 1920 px, claro e escuro, sem sobreposição de texto
- [ ] teclado: todos os controles alcançáveis, foco visível
- [ ] orçamentos da seção 13 medidos e anotados

---

## 15. Regras do `DESIGN.md` que a cena toca

A cena de marketing esbarra em regras de Reflexo. Dispense por escrito, com motivo **desta tela**. Motivo copiado daqui não vale.

| Regra | Quando a cena esbarra | O que o waiver precisa dizer |
|---|---|---|
| R3 (glow, halo) | brilho em algo aceso ou em movimento | que estado o brilho comunica; sem estado, remova |
| R7 (primária fora de ação) | a virada usa a cor da marca | que ela marca estado e que o CTA segue distinguível |
| R19 (mock no lugar de print) | interface do produto redesenhada ao lado | por que ela precisa responder ao toque |
| Movimento, escopo público | mais de um elemento animado | que a história é o conteúdo e que existe pausa |

O Piso (P1 a P13) não se dispensa. Em especial P8: **nenhuma métrica, nome de cliente ou depoimento inventado**, nem dentro da cena. Nomes fictícios são declarados como fictícios na página.
