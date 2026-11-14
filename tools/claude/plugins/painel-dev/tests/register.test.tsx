/*
 * FM-1: a aba escolhida não persiste em $.state; ao reabrir o painel volta para a aba padrão.
 * FM-2: [removido com a aba Goal] FILA.md em formato inesperado derruba o painel com exceção em vez de mostrar "—".
 * FM-3: gh indisponível quebra o painel em vez de marcar o cartão do PR como "indisponível".
 * FM-4: transição de CI pendente→falha não gera toast, ou o repete no poll seguinte.
 * FM-5: [removido com a aba Goal] o botão "▶ /task <ID>" não preenche o prompt com o texto exato, ou submete a mensagem.
 * FM-6: branch master não mostra a faixa vermelha, ou branch feature/ mostra faixa por engano.
 * FM-7: /painel-status não devolve texto com a branch e o PR.
 * FM-8: um refresh pedido durante outro em andamento é descartado e o painel fica com a branch velha.
 * FM-9: /painel-status chamado com refresh em andamento responde com o estado velho em vez de esperar a passada enfileirada.
 * FM-10: /painel-status espera um refresh travado até estourar o orçamento do hook em vez de responder do estado atual com "atualizado há Ns".
 * FM-11: troca de PR (ou de branch) gera toast falso de CI ao comparar o estado de um PR com o de outro.
 * FM-12: aba persistida inexistente derruba o painel com TypeError em vez de cair na aba Agentes.
 * FM-13: falha ao ler o estado no render do Pane propaga em vez de mostrar "painel indisponível".
 * FM-14: o poll continua rodando depois que o painel fecha, ou nunca roda com o painel aberto.
 * FM-15: Enter no campo de triagem envia (prompt.submit ou command.run de origem plugin), abre diálogo, ou não preenche "/task <descrição>".
 * FM-16: texto de triagem vazio (Enter ou "Triar") preenche "/task ", abre diálogo ou envia.
 * FM-17: [removido com a aba Goal e com o parser de pendentes] tabela da FILA com colunas em outra ordem lê o id da coluna errada porque os índices da tabela anterior sobrevivem.
 * FM-18: [removido com a aba Goal e com o parser de pendentes] o mesmo id em duas tabelas da FILA aparece duas vezes nas pendentes.
 * FM-19: o painel numa superfície que não é o terminal arma o timer de poll.
 * FM-20: caminho com acento aparece escapado ("\\303...") porque o git roda sem core.quotePath=false.
 * FM-21: spawn de subagente não aparece na aba Agentes com tipo, modelo e descrição.
 * FM-22: turn.complete do subagente não o marca como concluído (reason 'answer') ou como falho (reason 'error'/'aborted').
 * FM-23: tool.call dentro de subagente é atribuído ao lead, ou do lead a um subagente.
 * FM-24: os hooks de rastreio alteram/negam o spawn ou o resultado do tool.call, ou um erro no rastreio quebra a chamada.
 * FM-25: registro cresce sem limite (mais de 20 agentes ou 30 linhas de log), ou uma rajada de eventos vira uma escrita por evento.
 * FM-26: a animação não avança (spinner/fluxo igual depois de ui.advance) ou o Client desmonta por loop de render.
 * FM-27: registro gravado num shape anterior/malformado derruba o painel em vez de mostrar estado vazio.
 * FM-28: o prompt/answer do subagente vaza para o estado ou para a tela.
 * FM-29: com o registro cheio, o corte descarta agente em execução antes de um já encerrado, ou o reconcile acrescenta agente encerrado.
 * FM-30: uma rajada de eventos sem flush enche a fila sem limite ou perde os eventos mais novos.
 * FM-31: /clear mantém a lista de agentes da conversa anterior.
 * FM-32: description ou motivo longos são gravados inteiros no estado.
 * FM-33: aba persistida 'overview' ou 'goal' (removidas na 0.5.0) derruba o painel ou mantém uma aba que não existe em vez de cair em 'agents'.
 * FM-34: o rodapé sai amarelo ou vermelho sem alerta, ou verde com alerta ativo (CI falhando, branch protegida).
 * FM-35: com alerta ativo o rodapé não leva o texto curto do problema na frente, ou apaga os rótulos de modo do engine.
 * FM-36: a aba Uso sem leitura de limites mostra barras inventadas em vez do estado vazio explícito.
 * FM-37: a aba Uso mostra o tom errado para a faixa (>= 90% sem vermelho, < 70% sem verde) ou perde percentual e renovação.
 * FM-38: o session.measure não chega à aba Uso, ou custo e duração ficam em branco com leitura presente.
 * FM-39: uma coleta lenta, lida antes de um session.measure, sobrescreve a leitura mais nova da aba Uso.
 * FM-40: /clear mantém na aba Uso o custo e a duração da conversa anterior.
 * FM-41: o rodapé mostra "sem git" verde antes da primeira coleta em vez de "carregando…" apagado.
 * FM-42: o contexto acima de 85% (limite da faixa) aparece verde na aba Uso, ou 85% a 89% fica vermelho por usar a escala dos limites do plano.
 * FM-43: erro ao registrar os comandos no session.start quebra o início da sessão, ou a primeira coleta deixa de rodar.
 * FM-44: erro ao gravar o contexto no session.measure descarta a leitura de uso (custo, limites) do mesmo measure.
 * FM-45: PR com conflito aparece vermelho no cartão do painel e amarelo na faixa e no rodapé.
 * FM-46: registro com agente sem os campos que o Client lê (ex.: sem description) passa no guarda e derruba a aba Agentes em vez de mostrar o estado vazio.
 * FM-47: "↻ Atualizar" conta à frente/atrás sem buscar origin/master antes, ou o poll e os gatilhos automáticos fazem fetch pela rede.
 * FM-48: comando Bash que só cita "git"/"gh" como palavra (`grep -rn git docs`) dispara a coleta, ou `cd x && git status` não dispara.
 * FM-49: subagente concluído pelo turn.complete e depois listado como `idle` no $.agent.list() volta a "ocioso" e reaparece no palco.
 * FM-50: teammate que passa de `running` a `idle` pelo reconcile fica no palco depois de RETURN_FLOW_MS e não gera linha no log.
 * FM-51: com encerrados ou ociosos na frente, um agente novo rodando aparece depois deles no palco, em vez de primeiro.
 * FM-52: agente encerrado sai do palco antes de a animação de volta terminar, ou nunca sai; a linha "fora do palco" some ou conta errado.
 * FM-53: "de volta ao lead" não acende com todos os subagentes `idle` e o lead rodando.
 * FM-54: `idle` que recebe turn.start não volta ao palco como rodando.
 * FM-55: repo Nx com pnpm não oferece `! pnpm exec nx affected -t lint test build` e os scripts lint/test/build como `! pnpm <script>`, ou um botão envia em vez de só preencher.
 * FM-56: sem lockfile nem `packageManager` o QA local não cai para `npm run <script>`.
 * FM-57: o campo `packageManager` do package.json perde para o lockfile.
 * FM-58: os estados do compose se confundem: de pé -> "● de pé" + down; derrubado -> "○ derrubada" + up -d; docker falhando -> "? docker indisponível" sem botão.
 * FM-59: sem package.json nem compose na raiz o card mostra botões em vez do estado vazio.
 * FM-60: mudança não commitada não aparece no gate (plural e singular), ou aparece com a árvore limpa.
 * FM-61: com a sessão numa subpasta, package.json, compose e docker não usam a raiz do git.
 * FM-62: com `origin/HEAD` em origin/main, contagem, log, texto e fetch ainda usam origin/master.
 * FM-63: sem `origin/HEAD` a base não cai para o primeiro de main/master/develop que existe, ou sem nenhum roda rev-list contra ref inexistente.
 * FM-64: o último comando do fluxo não aparece no cabeçalho, um comando fora do fluxo (`/compact`, o do painel) o sobrescreve, ou o `/clear` não o esquece.
 * FM-65: sem arquivo de fluxo a aba Fluxo fica indisponível em vez do fluxo embutido, ou o `.claude/painel-dev.json` do repo não é lido antes do prompt-router legado.
 * FM-74: registro guardado no shape `agents-1` (sem `segments`), ou `agents-2` sem `segments`, passa no guarda e derruba a aba Agentes ao ler `segments`, em vez de mostrar o estado vazio.
 * FM-75: o turn.start de um subagente não abre segmento (end null) ou o turn.complete não o fecha com end = horário do complete e reason do complete.
 * FM-76: turn.complete sem turn.start visto não cria segmento, ou cria com start = horário do complete (duração zero) em vez de at - durationMs.
 * FM-77: o lead não soma tokensIn/tokensOut e turnCount a cada turn.complete (sobrescreve o total ou deixa em zero), ou o turnCount do agente não conta um turno por turn.complete.
 * FM-78: o turnId do lead não é gravado no turn.start, ou continua gravado depois do turn.complete.
 * FM-79: turn.complete com turnId diferente do segmento aberto fecha esse segmento por engano (casamento ignora o turnId) e o segmento do turno certo fica aberto para sempre.
 * FM-80: um ator passa de 12 segmentos no registro, ou a poda por ator derruba os segmentos mais novos em vez dos mais antigos.
 * FM-81: o registro passa de 150 segmentos no total, mesmo com cada ator abaixo do teto por ator.
 * FM-82: o agente descartado por excesso (mais de 20) deixa segmentos órfãos no registro.
 * FM-83: registro `agents-2` com `segments` malformado (item com start que não é número, turnId que não é string/null) passa no guarda em vez de mostrar o estado vazio.
 * FM-84: a barra da aba Uso não limita o percentual fora de 0..100 (130% desenha mais de 16 colunas ou -20% desenha preenchido), ou 40% deixa de preencher 6 de 16 colunas.
 * FM-85: dois turn.start seguidos do mesmo ator, sem turn.complete entre eles, deixam o primeiro segmento aberto para sempre em vez de fechá-lo no horário do segundo start.
 * FM-86: agente detectado só pelo reconcile nasce com segmento inventado ou com turnCount diferente de 0.
 * FM-87: agente com segmento aberto que o reconcile leva a idle/killed fica com o segmento aberto, e a timeline o mostra rodando para sempre.
 * FM-88: turn.complete de um turno cujo segmento já foi fechado (agente levado a killed pelo reconcile depois do turn.start, ou start repetido) anexa um segundo segmento com o mesmo turnId em vez de atualizar o existente.
 * FM-89: a barra do quadro "quem vê o quê" não é proporcional ao maior total de tokens.
 * FM-90: a aba 'session' salva em $.state não é restaurada ao reabrir o painel, ou um valor salvo desconhecido (ex.: 'sessao') não cai na aba Agentes.
 * FM-91: com a aba 'session' o registro de agentes não é lido e a aba mostra vazio apesar de haver agente.
 * FM-92: ator sem segmento (agente só detectado pelo reconcile) aparece com intervalo inventado em vez de "sem dado".
 * FM-93: segmento aberto (end null) não se estende até o agora: a barra do ator em execução não cresce.
 * FM-94: a timeline continua com barra com menos de 40 colunas, ou vira lista com 40 ou mais.
 * FM-95: o layout em duas colunas começa abaixo de 96 colunas, ou não começa em 96.
 * FM-96: o quadro "quem vê o quê" ou qualquer bloco da aba mostra texto de prompt, resposta ou input; ou o quadro mostra algo além de rótulo e números.
 * FM-97: o pedido de tamanho cheio passa de 45% da largura, fica abaixo de 24 colunas, ou inventa largura quando ela é desconhecida.
 * FM-98: /painel sessao não grava a aba Sessão, ou grava e não abre o painel.
 * FM-99: /painel cheio não grava 'full', ou não chama ui.open com columns e rows, ou com o painel aberto reabre sem ui.close antes, ou a abertura por comando e a do resize pedem `focus` e tiram o teclado do prompt.
 * FM-100: argumento desconhecido muda a aba salva, ou não responde com a lista de argumentos válidos.
 * FM-101: o painel não abre cheio por padrão (columns no teto e rows acima de qualquer terminal), /painel-tamanho não alterna cheio e normal, o normal ainda pede columns e rows, ou o ui.open do resize pede `focus`.
 * FM-102: com Client falho (clientFault) a aba Sessão fica vazia ou derruba o painel em vez de desenhar a timeline estática.
 * FM-103: sem foco o cabeçalho não mostra a dica "ctrl+x tab para usar as teclas", ou a mostra com foco.
 * FM-104: o cabeçalho mostra o rótulo do botão de tamanho errado, o tamanho concedido errado, ou omite a nota do pedido ao engine (com a tecla de ajuste) em tamanho cheio.
 * FM-105: o "agora" da timeline não avança sem novo redesenho, ou o Client da aba Sessão desmonta por setState em cascata.
 * FM-106: placement diferente de 'dock'/'inline' (ex.: 'widget') quebra o cabeçalho em vez de virar 'dock'.
 * FM-107: ui.close rejeitado ao trocar o tamanho com o painel aberto impede o ui.open seguinte.
 * FM-108: as abas saem fora da ordem Uso, Agentes, Sessão, Git & PR, Fluxo, Guia, ou o hotkey de uma aba está errado.
 * FM-109: o tail do log ignora o espaço concedido (rows): mostra mais que o teto ou menos que o piso de linhas.
 * FM-147: segmento aberto de ator inativo é desenhado até o "agora" da coleta, e o ator ocioso aparece rodando.
 * FM-148: com a leitura de estado de `size` negada, /painel, /painel-sessao ou /painel-tamanho deixam de abrir o painel.
 * FM-110: texto `! pnpm local test`, texto livre ou vazio vira command/args em parseSlash -> um botão `!` poderia ser enviado como slash.
 * FM-111: canSend aceita comando fora de SENDABLE ou `/plan` sem argumento -> comando que só deve preencher seria enviado.
 * FM-112: "Enviar" não roda o comando certo, ou roda e também preenche o prompt.
 * FM-113: "Só preencher" ou texto livre de "Other" roda o comando.
 * FM-114: dispensar o diálogo roda o comando ou preenche o prompt.
 * FM-115: comando fora de SENDABLE (`/debug`) abre diálogo ou roda.
 * FM-116: confirmAndRun de texto `! ...` abre diálogo ou roda.
 * FM-117: `/plan` sem argumento abre diálogo ou roda.
 * FM-118: rejeição do command.run vira silêncio ou preenchimento do prompt em vez de toast com o motivo.
 * FM-119: o diálogo de envio muda de pergunta, opções ou header, ou ignora o lead rodando ("entra na fila").
 * FM-120: o argumento do `/task` é mal mapeado (painel, Spec pendente, texto livre) ou dispensar ainda roda algo.
 * FM-121: `/pr` e `/spec` mapeiam o argumento errado ou inventam argumento fora de review, título e ID.
 * FM-122: texto livre com quebra de linha chega ao prompt ou ao command.run em mais de uma linha.
 * FM-123: o botão `/pr` da aba Git & PR pula o diálogo de argumento ou envia argumento diferente do escolhido.
 * FM-124: "Triar" fixa um effort ou não mostra a recomendação lida de flowConfig.levels.
 * FM-125: "Triar" com `/debug` envia ou abre o diálogo de envio.
 * FM-126: "Triar" com `/plan <texto>` envia ou abre o diálogo de envio.
 * FM-127: dispensar em qualquer passo da triagem guiada deixa efeito (fill, run ou toast de envio).
 * FM-128: a mensagem a um agente grava o texto em estado, log, toast ou tela, ou o log perde "mensagem enviada" e o tipo do agente.
 * FM-129: agente encerrado (`completed`) recebe mensagem (a retomada gasta tokens) ou o clique em silêncio sem toast.
 * FM-130: o status velho do registro autoriza o envio quando `$.agent.list()` já diz que o agente terminou.
 * FM-131: entrega recusada (`isDelivered: false`) some em silêncio, ou grava a linha "mensagem enviada" no log.
 * FM-132: mensagem vazia ou só de espaços é enviada ao agente.
 * FM-133: "interromper lead" aborta sem confirmação, com "Cancelar" ou diálogo dispensado, ou aborta com um turnId que não é o do lead.
 * FM-134: abort rejeitado derruba o painel sem toast, ou o turno que mudou durante o diálogo é abortado.
 * FM-135: o turnId do lead fica velho depois do turn.complete, é trocado pelo turn.start de um subagente ou sobrevive a uma sessão nova.
 * FM-136: o botão "interromper lead" é desenhado com o lead ocioso, ou some com o lead rodando.
 * FM-137: `ui.view` com deny ou rejeitado passa em silêncio, "ver" pede o agente errado, ou "voltar ao lead" pede um agente em vez de `{}`.
 * FM-138: o indicador de vista some, mostra o tipo errado ou não oferece "voltar ao lead"; ou aparece sem agente em vista.
 * FM-139: os controles de agente diferem entre as abas Agentes e Sessão.
 * FM-140: agente `completed`, `failed` ou `killed` aparece com "ver" e campo de mensagem.
 * FM-141: o evento `message` com agente fora do registro lança, perde a linha de log ou deixa passar o texto; a poda de 30 linhas é perdida.
 * FM-142: o botão `/validate` ou `/commit` da aba Git & PR envia sem passar pelo diálogo.
 * FM-143: `/review` rejeitado pelo engine some sem toast ou preenche o prompt em silêncio.
 * FM-144: o botão `/task` da aba Fluxo pula o diálogo de argumento.
 * FM-145: botões da mesma aba compartilham hotkey, ou um hotkey reservado (1 a 6, e) é reutilizado.
 * FM-149: o aviso "entra na fila" do diálogo segue o turno do lead: aparece com subagente rodando e sem lead, não some quando só o subagente termina, e não sobrevive a turn.complete do lead nem a /clear.
 * FM-150: hotkeys do controle de agentes repetidos entre si ou com os das abas/tamanho nas abas Agentes e Sessão anulam botões.
 * FM-151: comando de nome `constructor` (ou `toString`) na configuração do roteador vira hotkey inválido e a aba Fluxo deixa de desenhar.
 * FM-152: os botões de ação têm hotkey mas a tela não diz qual tecla aciona cada um -> a pessoa não descobre as teclas.
 * FM-153: o cabeçalho promete redimensionar e não diz as teclas reais -> a pessoa aperta "Expandir", nada muda e ela não sabe alargar (docado: ctrl+x ← / →; inline: ctrl+x ↑ / ↓).
 * FM-154: a aba Sessão só passa a duas colunas com 100 colunas, que o painel docado não alcança num terminal de 220 (teto 98) -> o layout largo nunca aparece.
 * FM-155: depois de "Enviar" ou de "Só preencher" o plugin pede o foco de volta -> o painel toma o teclado quando a pessoa vai digitar; ou depois de dispensar ou de falha de envio não pede -> a tecla seguinte cai no painel.
 * FM-156: o bloco Controle fica no fim da aba -> com agente rodando ele nasce abaixo da dobra; ou vai ao topo sem nada a controlar e empurra o conteúdo; ou um dos três motivos (lead interrompível, agente elegível, agente em vista) deixa de bastar sozinho para levá-lo ao topo.
 * FM-157: o campo de mensagem desenha "mensagem: :" (rótulo com dois-pontos somado ao do engine).
 * FM-158: mais de 8 agentes elegíveis e a tela não diz que há agentes fora da lista.
 * FM-159: "interromper lead" é desenhado sem o plugin conhecer o turno (após recarregar) -> botão que só responde "o turno já terminou".
 * FM-160: o comando cheio responde como se o tamanho tivesse mudado, sem dizer que o engine pode manter o tamanho guardado.
 * FM-161: `plan` ou `debug` continuam enviáveis sem botão que os use -> lista fechada maior que a superfície; `/plan <texto>` passa em canSend.
 * FM-162: o diálogo do /review não avisa que roda o gate de revisão com subagentes; ou o aviso aparece em outro comando; ou o aviso de fila vem antes dele.
 * FM-163: modelo de nome `constructor`/`toString` na configuração do roteador vira cor inválida e a aba Fluxo deixa de desenhar.
 * FM-164: no modo lista (< 40 colunas) a timeline conta os segmentos guardados (máx. 12) em vez do turnCount do ator -> diverge do quadro "quem vê o quê".
 * FM-167: o quadro "quem vê o quê" escreve "1 turnos" e "1 passos" -> plural errado com contagem 1.
 * FM-169: o pedido de foco depois de um diálogo reabre um painel que a pessoa fechou enquanto o comando esperava na fila.
 * FM-170: com 96 colunas a linha do quadro estoura o bloco de 47 e o truncamento esconde a unidade dos tokens.
 * FM-171: a opção pré-selecionada do diálogo de envio (ou de interromper) é a que age -> um Enter involuntário envia o comando ou aborta o turno.
 */
import { expect, mock, test } from 'claude-code/testing';
import type { Engine } from 'claude-code/testing';
import type { AgentInfo, On, SessionUsage } from 'claude-code';
import { applyAll, applyEvent, emptyRegistry } from '../hooks/lib/agents';
import { askArgs, canSend, confirmAndRun, parseSlash } from '../hooks/lib/send';
import { visibilityCounts } from '../hooks/lib/timeline';
import type { SendPorts } from '../hooks/lib/send';
import { SessionBoardView } from '../hooks/views/session-board';

const ROOT = '/repo';
const WINDOW = { scroll: { offset: 0, bodyRows: 40 }, view: {} };
const BAND_PROPS = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 10,
  bodyColumns: 120,
  ...WINDOW,
};
const PANE_PROPS = {
  title: 'Painel Dev',
  isFocused: true,
  bodyColumns: 100,
  placement: 'dock',
  ...WINDOW,
} as const;
type AgentsStored =
  | 'malformed'
  | 'old-shape'
  | 'throws'
  | 'partial'
  | 'agents-1-registry'
  | 'no-segments'
  | 'bad-segments';
type GhMode = 'pending' | 'fail' | 'missing';
type StackMode = 'down' | 'up' | 'broken';

const OLD_LEAD = {
  model: null,
  effort: null,
  status: 'idle',
  turnStartedAt: null,
  stepCount: 0,
  toolCount: 0,
  lastTool: null,
};
const NEW_LEAD = {
  ...OLD_LEAD,
  tokensIn: 0,
  tokensOut: 0,
  turnCount: 0,
  turnId: null,
};
const SURVIVOR = {
  id: 'ag-s',
  type: 'worker',
  name: null,
  description: 'agente-sobrevivente',
  model: null,
  effort: null,
  parentId: null,
  background: false,
  status: 'running',
  startedAt: 0,
  endedAt: null,
  stepCount: 0,
  toolCount: 0,
  lastTool: null,
  tokensIn: 0,
  tokensOut: 0,
  turnCount: 0,
  reason: null,
};
type World = {
  branch: string;
  fila: string | null;
  gh: GhMode;
  toasts: string[];
  fills: { text: string; submit?: boolean }[];
  submits: number;
  statusGate?: Promise<void>;
  prNumber: number;
  paneOpen: boolean;
  statusCalls: number;
  changedPath: string;
  brokenGit: boolean;
  forcedTab: string | null;
  sizeStored: 'normal' | 'full' | null;
  spawned: number;
  spawnDeny: string | null;
  agentsStored: AgentsStored | null;
  agentWrites: string[];
  routerConfig: string | null;
  listed: AgentInfo[];
  usage: SessionUsage | null;
  registerDeny: string | null;
  deniedKey: string | null;
  deniedGetKey: string | null;
  paneEvents: string[];
  mergeable: 'MERGEABLE' | 'CONFLICTING';
  runs: string[][];
  cwds: (string | undefined)[];
  stack: StackMode;
  originHead: string | null;
  remotes: string[];
  files: string[];
  packageJson: string | null;
  sessionRoot: string;
  repoTop: string | null;
  dirtyCount: number;
  readPaths: string[];
  listedPaths: string[];
  opens: {
    id: string;
    title?: string;
    columns?: number;
    rows?: number;
    focus?: boolean;
  }[];
  closes: string[];
  closeDeny: string | null;
  asks: { question: string; options: string[]; header: string }[];
  askAnswers: (string | null)[];
  commandRuns: { command: string; args: string }[];
  runReject: boolean;
  views: { agentId?: string }[];
  viewDeny: string | null;
  viewReject: boolean;
  sends: { agentId: string; text: string }[];
  sendResult: { isDelivered: true } | { isDelivered: false; reason: string };
  aborts: string[];
  abortReject: boolean;
  onAsk: (() => Promise<unknown>) | null;
};

const newWorld = (patch: Partial<World> = {}): World => ({
  branch: 'feature/work-1',
  fila: null,
  gh: 'pending',
  toasts: [],
  fills: [],
  submits: 0,
  prNumber: 12,
  paneOpen: false,
  statusCalls: 0,
  changedPath: 'a.ts',
  brokenGit: false,
  forcedTab: null,
  sizeStored: null,
  spawned: 0,
  spawnDeny: null,
  agentsStored: null,
  agentWrites: [],
  routerConfig: null,
  listed: [],
  usage: null,
  registerDeny: null,
  deniedKey: null,
  deniedGetKey: null,
  paneEvents: [],
  mergeable: 'MERGEABLE',
  runs: [],
  cwds: [],
  stack: 'down',
  originHead: 'origin/master',
  remotes: ['origin/master'],
  files: [],
  packageJson: null,
  sessionRoot: ROOT,
  repoTop: ROOT,
  dirtyCount: 1,
  readPaths: [],
  listedPaths: [],
  opens: [],
  closes: [],
  closeDeny: null,
  asks: [],
  askAnswers: [],
  commandRuns: [],
  runReject: false,
  views: [],
  viewDeny: null,
  viewReject: false,
  sends: [],
  sendResult: { isDelivered: true },
  aborts: [],
  abortReject: false,
  onAsk: null,
  ...patch,
});

const rollup = (mode: GhMode): object[] => [
  {
    name: 'lint',
    status: 'COMPLETED',
    conclusion: 'SUCCESS',
    startedAt: '2026-10-30T10:00:00Z',
    completedAt: '2026-10-30T10:00:45Z',
    detailsUrl: 'https://ci.example/lint',
  },
  mode === 'fail'
    ? { name: 'build', status: 'COMPLETED', conclusion: 'FAILURE' }
    : { name: 'build', status: 'IN_PROGRESS', conclusion: '' },
];

const ghOutput = (world: World) =>
  world.gh === 'missing'
    ? { exitCode: 1, stdout: '', stderr: 'gh: command not found' }
    : {
        exitCode: 0,
        stderr: '',
        stdout: JSON.stringify({
          number: world.prNumber,
          title: 'Painel v2',
          state: 'OPEN',
          url: 'https://github.example/pull/12',
          mergeable: world.mergeable,
          reviewDecision: null,
          statusCheckRollup: rollup(world.gh),
        }),
      };

const PANE_INFO = {
  id: 'painel',
  title: 'Painel Dev',
  isShown: true,
  isFocused: false,
  isPlaced: true,
};

const QUOTED_PATH = '"a\\303\\247\\303\\243o.ts"';

const gitVerb = (argv: readonly string[]): string | undefined =>
  argv.find((arg) => ['status', 'rev-list', 'log'].includes(arg));

const changedPathFor = (world: World, argv: readonly string[]): string =>
  world.changedPath === 'ação.ts' && !argv.includes('core.quotePath=false')
    ? QUOTED_PATH
    : world.changedPath;

const FAILED_RUN = { exitCode: 1, stdout: '', stderr: 'erro' };

const dockerOutput = (world: World) => {
  if (world.stack === 'broken') return FAILED_RUN;
  const stdout = world.stack === 'up' ? 'abc123\n' : '';
  return { exitCode: 0, stdout, stderr: '' };
};

const symbolicRefOutput = (world: World) =>
  world.originHead === null
    ? FAILED_RUN
    : { exitCode: 0, stdout: `${world.originHead}\n`, stderr: '' };

const revParseOutput = (world: World, argv: readonly string[]) => {
  if (argv.includes('--show-toplevel'))
    return world.repoTop === null
      ? FAILED_RUN
      : { exitCode: 0, stdout: `${world.repoTop}\n`, stderr: '' };
  const ref = argv[argv.length - 1] ?? '';
  return world.remotes.includes(ref)
    ? { exitCode: 0, stdout: 'a1b2c3d\n', stderr: '' }
    : FAILED_RUN;
};

const dirtyLines = (world: World, argv: readonly string[]): string =>
  Array.from({ length: world.dirtyCount }, (_, index) =>
    index === 0
      ? ` M ${changedPathFor(world, argv)}\n`
      : ` M extra-${index}.ts\n`,
  ).join('');

const processOutput = (world: World, argv: readonly string[]) => {
  if (argv[0] === 'docker') return dockerOutput(world);
  if (argv.includes('symbolic-ref')) return symbolicRefOutput(world);
  if (argv[0] === 'gh') return ghOutput(world);
  if (argv.includes('rev-parse')) return revParseOutput(world, argv);
  const verb = gitVerb(argv);
  const stdout =
    verb === 'status'
      ? `## ${world.branch}...origin/${world.branch}\n${dirtyLines(world, argv)}`
      : verb === 'rev-list'
        ? '2\t0\n'
        : 'abc1234 mensagem\n';
  return { exitCode: 0, stdout, stderr: '' };
};

function must<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('expected a value');
  return value;
}

function answerWorld(on: On, world: World): void {
  mock.env(on, {});
  on('tool.call', { tool: 'AskUserQuestion' }, async (_$, e) => {
    await world.onAsk?.();
    const asked = must(e.questions[0]);
    world.asks.push({
      question: asked.question,
      options: asked.options.map((option) => option.label),
      header: asked.header,
    });
    const answer = world.askAnswers.shift() ?? null;
    return answer === null
      ? { deny: 'dismissed' }
      : {
          result: {
            questions: e.questions,
            answers: { [asked.question]: answer },
          },
        };
  });
  on('command.run', (_$, e, next) => {
    if (e.origin.kind !== 'plugin') return next(e);
    world.commandRuns.push({ command: e.command, args: e.args });
    if (world.runReject) throw new Error('refused');
    return { text: '' };
  });
  on('ui.view', (_$, e) => {
    world.views.push(e.agentId === undefined ? {} : { agentId: e.agentId });
    if (world.viewReject) throw new Error('view refused');
    return { value: world.viewDeny === null ? {} : { deny: world.viewDeny } };
  });
  on('session.send', (_$, e) => {
    world.sends.push({ agentId: e.to, text: e.text });
    return world.sendResult;
  });
  on('turn.abort', (_$, e) => {
    world.aborts.push(e.turnId);
    if (world.abortReject) throw new Error('turn is over');
    return { value: undefined };
  });
  on('tool.call', { tool: 'Bash' }, () => ({
    result: { stdout: '', stderr: '' },
  }));
  on('tool.call', () => ({ result: { marker: 'bottom' } }));
  on('agent.spawn', () => {
    if (world.spawnDeny !== null) return { deny: world.spawnDeny };
    world.spawned += 1;
    return { model: 'claude-sonnet-5-5', agentId: `ag-${world.spawned}` };
  });
  on('session.end', () => ({ sessionId: 'test-session' }));
  on('agent.list', () => ({ value: world.listed }));
  on('turn.start', (_$, e) => ({ turnId: e.turnId }));
  on('turn.complete', () => ({ text: '' }));
  on('turn.step', async function* (_$, e) {
    return {
      turnId: e.turnId,
      index: e.index,
      answer: 'bottom',
      toolUses: [],
      stopReason: 'end_turn' as const,
      usage: null,
    };
  });
  on('state.set', (_$, e, next) => {
    if (e.key === world.deniedKey) return { deny: 'state down' };
    if (e.key === 'agents') world.agentWrites.push(JSON.stringify(e));
    if (e.key === 'size') world.sizeStored = null;
    return next(e);
  });
  on('session.id', () => ({ value: 'test-session' }));
  on('session.start', (_$, e) => ({ cwd: e.cwd }));
  on('session.root', () => ({ value: world.sessionRoot }));
  on('command.register', () =>
    world.registerDeny === null
      ? { value: { command: 'ok' } }
      : { deny: world.registerDeny },
  );
  on('ui.status', () => ({ value: undefined }));
  on('session.usage', () =>
    world.usage === null ? { deny: 'no usage' } : { value: world.usage },
  );
  on('session.measure', (_$, e) => ({ changed: e.changed }));
  on('ui.panes', () => ({
    value: world.paneOpen ? [PANE_INFO] : [],
  }));
  on('ui.open', (_$, e) => {
    world.opens.push({
      id: e.id,
      title: e.title,
      columns: e.columns,
      rows: e.rows,
      focus: e.focus,
    });
    world.paneEvents.push('open');
    world.paneOpen = true;
    return { value: { isPlaced: true } };
  });
  on('ui.close', (_$, e) => {
    if (world.closeDeny !== null) return { deny: world.closeDeny };
    world.closes.push(e.id);
    world.paneEvents.push('close');
    world.paneOpen = false;
    return { value: undefined };
  });
  on('state.get', (_$, e, next) => {
    if (e.key === world.deniedGetKey) return { deny: 'state down' };
    if (e.key === 'agents' && world.agentsStored === 'partial') {
      const partial = {
        lead: NEW_LEAD,
        agents: [{ id: 'ag-x' }],
        log: [],
        segments: [],
      };
      return {
        value: { value: { shape: 'agents-2', value: partial }, version: 1 },
      };
    }
    if (e.key === 'agents' && world.agentsStored === 'agents-1-registry') {
      const lead = { ...OLD_LEAD };
      const old = { lead, agents: [], log: [] };
      return {
        value: { value: { shape: 'agents-1', value: old }, version: 1 },
      };
    }
    if (e.key === 'agents' && world.agentsStored === 'no-segments') {
      const value = { lead: NEW_LEAD, agents: [], log: [] };
      return {
        value: { value: { shape: 'agents-2', value }, version: 1 },
      };
    }
    if (e.key === 'agents' && world.agentsStored === 'bad-segments') {
      const segments = [
        { actor: 'lead', turnId: 1, start: 'x', end: null, reason: null },
      ];
      const agents = [SURVIVOR];
      const value = { lead: NEW_LEAD, agents, log: [], segments };
      return {
        value: { value: { shape: 'agents-2', value }, version: 1 },
      };
    }
    if (e.key === 'agents' && world.agentsStored === 'throws')
      return { deny: 'state down' };
    if (e.key === 'agents' && world.agentsStored === 'malformed') {
      const junk = { lead: 'x', agents: 5, log: null };
      return {
        value: { value: { shape: 'agents-2', value: junk }, version: 1 },
      };
    }
    if (e.key === 'agents' && world.agentsStored === 'old-shape') {
      const old = { shape: 'agents-0', value: [{ id: 'ag-0' }] };
      return { value: { value: old, version: 1 } };
    }
    if (world.sizeStored !== null && e.key === 'size') {
      return {
        value: {
          value: { shape: 'size-1', value: world.sizeStored },
          version: 1,
        },
      };
    }
    if (world.forcedTab !== null && e.key === 'tab') {
      return {
        value: {
          value: { shape: 'tab-3', value: world.forcedTab },
          version: 1,
        },
      };
    }
    if (world.brokenGit && e.key === 'git') {
      const data = { isOk: true, at: 0, data: { branch: 'x' } };
      return { value: { value: { shape: 'git-3', value: data }, version: 1 } };
    }
    return next(e);
  });
  on('ui.render', { component: 'AbovePrompt' }, ($$, e) => {
    const { Box } = $$.ui.resolve(e);
    return <Box />;
  });
  on('ui.toast', (_$, e) => {
    world.toasts.push(e.text);
    return { value: undefined };
  });
  on('prompt.fill', (_$, e) => {
    world.fills.push({ text: e.text });
    return { isFilled: true };
  });
  on('prompt.submit', (_$, e) => {
    world.submits += 1;
    return e;
  });
  on('fs.exists', (_$, e) => ({
    value: e.path.endsWith('/FILA.md')
      ? world.fila !== null
      : world.files.some(
          (file) => e.path === `${world.repoTop ?? world.sessionRoot}/${file}`,
        ),
  }));
  on('fs.list', (_$, e) => {
    world.listedPaths.push(e.path);
    return {
      value:
        world.fila === null
          ? []
          : [
              {
                name: 'alpha',
                kind: 'dir' as const,
                size: 0,
                mtimeMs: 0,
                isLink: false,
              },
            ],
    };
  });
  on('fs.read', (_$, e) => {
    world.readPaths.push(e.path);
    if (e.path.endsWith('/package.json'))
      return world.packageJson === null
        ? { deny: 'ENOENT' }
        : { value: world.packageJson };
    return {
      value: e.path.endsWith('prompt-router.config.json')
        ? (world.routerConfig ?? '')
        : (world.fila ?? ''),
    };
  });
  on('process.run', async (_$, e) => {
    world.runs.push([...e.argv]);
    world.cwds.push(e.init?.cwd);
    const output = processOutput(world, e.argv);
    if (gitVerb(e.argv) === 'status') {
      world.statusCalls += 1;
      await world.statusGate;
    }
    return {
      value: {
        ...output,
        isStdoutTruncated: false,
        isStderrTruncated: false,
      },
    };
  });
}

type Clock = ReturnType<typeof mock.clock>;

async function startSession($: Engine, clock: Clock): Promise<void> {
  await $.session.start({ cwd: ROOT, surface: null, isInteractive: true });
  await clock.advance(1);
  await clock.settle();
}

const mountPane = ($: Engine) =>
  $.ui.mount({
    plugin: 'painel-dev',
    surface: 'terminal',
    component: 'Pane',
    requestId: 'painel',
    props: PANE_PROPS,
  });

type PanePatch = {
  view?: { agentId?: string };
  bodyColumns?: number;
  placement?: string;
  isFocused?: boolean;
  scroll?: { offset: number; bodyRows: number };
};

const mountPaneWith = ($: Engine, patch: PanePatch) =>
  $.ui.mount({
    plugin: 'painel-dev',
    surface: 'terminal',
    component: 'Pane',
    requestId: 'painel',
    props: { ...PANE_PROPS, ...patch } as never,
  });

const runCommandLine = (
  $: Engine,
  command: string,
  args: string,
  columns: number,
) =>
  $.command.run({
    command,
    args,
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns },
  });

const runPanel = ($: Engine, args: string, columns = 200) =>
  runCommandLine($, 'painel', args, columns);

const mountBand = ($: Engine) =>
  $.ui.mount({
    plugin: 'painel-dev',
    surface: 'terminal',
    component: 'AbovePrompt',
    props: BAND_PROPS,
  });

const expectNeverSent = (world: World): void => {
  expect(world.submits).toBe(0);
  expect(world.commandRuns).toEqual([]);
  expect(world.asks).toEqual([]);
};

async function boot($: Engine, on: On, world: World) {
  const clock = mock.clock(on);
  answerWorld(on, world);
  await startSession($, clock);
  return clock;
}

test('FM-1 a aba escolhida persiste ao reabrir o painel', async ($, on) => {
  await boot($, on, newWorld());
  const first = await mountPane($);
  await first.press({ key: 'tab-gitpr' });
  await first.unmount();
  const reopened = await mountPane($);
  expect(
    await reopened.find({ text: /Árvore de trabalho/ }),
  ).not.toBeUndefined();
  expect(await reopened.find({ text: /Alertas/ })).toBeUndefined();
});

test('FM-3 gh indisponível marca o cartão do PR sem quebrar', async ($, on) => {
  await boot($, on, newWorld({ gh: 'missing' }));
  const pane = await mountPane($);
  expect(await pane.find({ text: /Painel Dev/ })).not.toBeUndefined();
  expect(await pane.find({ text: /indisponível/ })).not.toBeUndefined();
});

test('FM-4 CI pendente→falha gera um toast e não repete no poll seguinte', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  world.gh = 'fail';
  await $.tool.call({ tool: 'Bash', command: 'git push' });
  await clock.advance(400);
  await clock.settle();
  expect(world.toasts).toEqual(['✖ CI falhou no PR #12: build']);
  await $.tool.call({ tool: 'Bash', command: 'git status' });
  await clock.advance(400);
  await clock.settle();
  expect(world.toasts).toHaveLength(1);
});

test('FM-6 branch master mostra a faixa vermelha', async ($, on) => {
  await boot($, on, newWorld({ branch: 'master' }));
  const band = await mountBand($);
  const alert = await band.find({ text: /você está em master/ });
  expect(alert).not.toBeUndefined();
  expect(
    await band.find({ text: /ctrl\+x p abre o painel/ }),
  ).not.toBeUndefined();
});

test('FM-6 branch feature/ não mostra a faixa', async ($, on) => {
  await boot($, on, newWorld());
  const band = await mountBand($);
  expect(await band.find({ text: /você está em/ })).toBeUndefined();
  expect(await band.find({ text: /ctrl\+x p/ })).toBeUndefined();
});

test('FM-7 /painel-status devolve branch e PR', async ($, on) => {
  await boot($, on, newWorld());
  const out = await $.command.run({
    command: 'painel-status',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 100 },
  });
  expect(out.text).toContain('feature/work-1');
  expect(out.text).toContain('PR: #12 Painel v2');
});

test('FM-8 refresh pedido durante outro em andamento não é descartado', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  let release: () => void = () => undefined;
  world.statusGate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const first = $.command.run({
    command: 'painel-status',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 100 },
  });
  await clock.settle();
  world.branch = 'master';
  await $.tool.call({ tool: 'Bash', command: 'git checkout master' });
  await clock.advance(400);
  await clock.settle();
  release();
  await first;
  await clock.settle();
  const band = await mountBand($);
  expect(await band.find({ text: /você está em master/ })).not.toBeUndefined();
});

const runStatus = ($: Engine) =>
  $.command.run({
    command: 'painel-status',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 100 },
  });

function gate(world: World): () => void {
  let release: () => void = () => undefined;
  world.statusGate = new Promise<void>((resolve) => {
    release = resolve;
  });
  return release;
}

test('FM-9 /painel-status com refresh em andamento espera a passada enfileirada', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const release = gate(world);
  const first = runStatus($);
  await clock.settle();
  world.branch = 'master';
  const second = runStatus($);
  await clock.settle();
  release();
  await first;
  const out = await second;
  expect(out.text).toContain('Branch: master');
});

test('FM-10 /painel-status com refresh travado responde do estado atual com "atualizado há Ns"', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const release = gate(world);
  const pending = runStatus($);
  await clock.settle();
  await clock.advance(6500);
  const out = await pending;
  expect(out.text).toContain('feature/work-1');
  expect(out.text).toMatch(/Atualizado há \d+s/);
  release();
  await clock.settle();
});

test('FM-11 troca de PR não gera toast de CI', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  world.prNumber = 13;
  world.gh = 'fail';
  await $.tool.call({ tool: 'Bash', command: 'git checkout outra' });
  await clock.advance(400);
  await clock.settle();
  expect(world.toasts).toEqual([]);
  world.gh = 'pending';
  await $.tool.call({ tool: 'Bash', command: 'git status' });
  await clock.advance(400);
  await clock.settle();
  world.gh = 'fail';
  await $.tool.call({ tool: 'Bash', command: 'git status' });
  await clock.advance(400);
  await clock.settle();
  expect(world.toasts).toEqual(['✖ CI falhou no PR #13: build']);
});

test('FM-12 aba persistida desconhecida cai na aba Agentes', async ($, on) => {
  await boot($, on, newWorld({ forcedTab: 'fantasma' }));
  const pane = await mountPane($);
  expect(await pane.find({ text: /Agentes da sessão/ })).not.toBeUndefined();
  expect(await pane.find({ text: /painel indisponível/ })).toBeUndefined();
});

for (const removed of ['overview', 'goal']) {
  test(`FM-33 aba persistida '${removed}' cai na aba Agentes com a visão geral`, async ($, on) => {
    await boot($, on, newWorld({ forcedTab: removed }));
    const pane = await mountPane($);
    expect(await pane.find({ text: /Agentes da sessão/ })).not.toBeUndefined();
    expect(await pane.find({ text: /Alertas|Tudo certo/ })).not.toBeUndefined();
    expect(await pane.find({ text: /painel indisponível/ })).toBeUndefined();
  });
}

test('FM-13 snapshot malformado no render mostra "painel indisponível" e a faixa passa adiante', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  world.brokenGit = true;
  const pane = await mountPane($);
  expect(await pane.find({ text: /painel indisponível/ })).not.toBeUndefined();
  const band = await mountBand($);
  expect(await band.find({ type: 'Box' })).not.toBeUndefined();
});

test('FM-14 o poll roda com o painel aberto e para quando ele fecha', async ($, on) => {
  const world = newWorld({ paneOpen: true });
  const clock = await boot($, on, world);
  await mountPane($);
  const afterBoot = world.statusCalls;
  await clock.advance(60_000);
  await clock.settle();
  expect(world.statusCalls).toBe(afterBoot + 1);
  world.paneOpen = false;
  await clock.advance(60_000);
  await clock.settle();
  const afterClose = world.statusCalls;
  await clock.advance(180_000);
  await clock.settle();
  expect(world.statusCalls).toBe(afterClose);
});

test('FM-15 Enter no campo de triagem só preenche o prompt', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  const pane = await mountPane($);
  await pane.press({ key: 'tab-flow' });
  await pane.input({ key: 'triage-input', text: 'ajustar filtro' });
  expect(world.fills).toEqual([{ text: '/task ajustar filtro' }]);
  expectNeverSent(world);
});

test('FM-16 triagem vazia não preenche "/task "', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  const pane = await mountPane($);
  await pane.press({ key: 'tab-flow' });
  await pane.input({ key: 'triage-input', text: '   ' });
  await pane.press({ key: 'triage-send' });
  expect(world.fills).toEqual([]);
  expect(world.opens).toEqual([]);
  expectNeverSent(world);
});

test('FM-19 painel fora do terminal não arma o timer de poll', async ($, on) => {
  const world = newWorld({ paneOpen: true });
  const clock = await boot($, on, world);
  await $.ui.mount({
    plugin: 'painel-dev',
    surface: 'desktop',
    component: 'Pane',
    requestId: 'painel',
    props: PANE_PROPS,
  });
  const afterBoot = world.statusCalls;
  await clock.advance(120_000);
  await clock.settle();
  expect(world.statusCalls).toBe(afterBoot);
});

test('FM-20 caminho com acento aparece sem escape', async ($, on) => {
  const world = newWorld({ changedPath: 'ação.ts' });
  await boot($, on, world);
  const pane = await mountPane($);
  await pane.press({ key: 'tab-gitpr' });
  expect(await pane.find({ text: /ação\.ts/ })).not.toBeUndefined();
});

const SPAWN_BASE = {
  tool_use_id: 'tu-1',
  prompt: 'p',
  description: 'editar o painel',
  subagentType: 'worker',
  provider: { plugin: 'engine', tier: 'core' },
  parentModel: 'claude-opus-5-5',
  background: false,
  fork: false,
} as const;

const spawn = (
  $: Engine,
  patch: { description?: string; prompt?: string; subagentType?: string } = {},
) => $.agent.spawn({ ...SPAWN_BASE, ...patch });

const complete = (
  $: Engine,
  agentId: string | undefined,
  reason: 'answer' | 'error' | 'aborted',
  answer = '',
) =>
  $.turn.complete({
    answer,
    durationMs: 4000,
    isAborted: reason === 'aborted',
    turnId: 't-1',
    agentId,
    reason,
    usage: {
      input_tokens: 10,
      output_tokens: 5,
      cache_read_input_tokens: 0,
      cache_creation_input_tokens: 0,
      model: 'claude-sonnet-5-5',
    },
  });

const completeTurn = (
  $: Engine,
  patch: {
    agentId?: string;
    turnId?: string;
    durationMs?: number;
    tokens?: number;
  } = {},
) =>
  $.turn.complete({
    answer: '',
    durationMs: patch.durationMs ?? 4000,
    isAborted: false,
    turnId: patch.turnId ?? 't-1',
    agentId: patch.agentId,
    reason: 'answer',
    usage: {
      input_tokens: patch.tokens ?? 10,
      output_tokens: patch.tokens ?? 5,
      cache_read_input_tokens: 0,
      cache_creation_input_tokens: 0,
      model: 'claude-sonnet-5-5',
    },
  });

const toolCall = ($: Engine, tool: string, agentId?: string) =>
  $.tool.call({ tool: 'Read', file_path: `/${tool}`, agentId });

async function flush(clock: Clock): Promise<void> {
  await clock.advance(400);
  await clock.settle();
}

async function openAgents($: Engine) {
  const pane = await mountPane($);
  await pane.press({ key: 'tab-agents' });
  await pane.unmount();
  return mountPane($);
}

const texts = async (pane: Awaited<ReturnType<typeof mountPane>>) =>
  (await pane.findAll({ type: 'Text', in: 'agents-flow' }))
    .map((one) => one.text)
    .join('\n');

test('FM-21 spawn aparece na aba Agentes com tipo, modelo e descrição', async ($, on) => {
  const world = newWorld({
    routerConfig: JSON.stringify({ models: { sonnet: 'Sonnet 5.5' } }),
    fila: '',
  });
  const clock = await boot($, on, world);
  await spawn($);
  await flush(clock);
  const pane = await openAgents($);
  const shown = await texts(pane);
  expect(shown).toContain('worker · Sonnet 5.5');
  expect(shown).toContain('editar o painel');
  expect(shown).toMatch(/delegou/);
  expect(shown).toContain('→ worker');
  expect(shown).not.toMatch(/nenhum subagente/);
});

test('FM-21 sem subagente mostra o lead e o estado vazio', async ($, on) => {
  await boot($, on, newWorld());
  const pane = await openAgents($);
  const shown = await texts(pane);
  expect(shown).toContain('sessão principal · lead');
  expect(shown).toContain('nenhum subagente nesta sessão ainda');
});

test('FM-22 turn.complete marca concluído, falho e interrompido', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($);
  await spawn($);
  await spawn($);
  await flush(clock);
  const first = await openAgents($);
  expect((await texts(first)).match(/rodando/g)).toHaveLength(3);
  await first.unmount();
  await clock.advance(4000);
  await complete($, 'ag-1', 'answer');
  await complete($, 'ag-2', 'error');
  await complete($, 'ag-3', 'aborted');
  await flush(clock);
  const shown = await texts(await openAgents($));
  expect(shown).toContain('pronto · 4s');
  expect(shown).toContain('falhou · 4s');
  expect(shown).toContain('interrompido · 4s');
  expect(shown).not.toMatch(/rodando/);
  expect(shown).toContain('worker');
  expect(shown).toMatch(/concluiu\s+4s/);
});

test('FM-23 tool.call de subagente não vai para o lead e vice-versa', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($);
  await flush(clock);
  await toolCall($, 'a', 'ag-1');
  await toolCall($, 'b', 'ag-1');
  await toolCall($, 'c');
  await flush(clock);
  const shown = await texts(await openAgents($));
  expect(shown).toContain('2 ferramentas · Read');
  expect(shown).toMatch(/ocioso · 0 passos · 1 ferramenta · Read/);
});

test('FM-24 o rastreio não altera spawn, negação nem tool.call', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const spawned = await spawn($);
  expect(spawned).toEqual({ model: 'claude-sonnet-5-5', agentId: 'ag-1' });
  const read = await toolCall($, 'a', 'ag-1');
  expect(read).toEqual({ result: { marker: 'bottom' } });
  const step = $.turn.step({
    turnId: 't-1',
    index: 0,
    model: 'claude-opus-5-5',
    effort: 'high',
    messageCount: 1,
  });
  let chunk = await step.next();
  while (!chunk.done) chunk = await step.next();
  expect(chunk.value).toMatchObject({
    turnId: 't-1',
    index: 0,
    answer: 'bottom',
    toolUses: [],
  });
  world.spawnDeny = 'sem permissão';
  expect(await spawn($)).toEqual({ deny: 'sem permissão' });
  await flush(clock);
  const shown = await texts(await openAgents($));
  expect(shown).toContain('recusado: sem permissão');
});

test('FM-24 erro ao ler o registro não quebra o spawn nem o tool.call', async ($, on) => {
  const world = newWorld({ agentsStored: 'throws' });
  const clock = await boot($, on, world);
  const spawned = await spawn($);
  expect(spawned).toEqual({ model: 'claude-sonnet-5-5', agentId: 'ag-1' });
  await flush(clock);
  expect(await toolCall($, 'a', 'ag-1')).toEqual({
    result: { marker: 'bottom' },
  });
  await flush(clock);
  expect(world.agentWrites).toEqual([]);
});

test('FM-25 o registro guarda 20 agentes e 30 linhas e agrupa a rajada', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  for (let i = 0; i < 25; i += 1) await spawn($);
  for (let i = 2; i <= 25; i += 1) await complete($, `ag-${i}`, 'answer');
  await flush(clock);
  const last = JSON.parse(world.agentWrites.at(-1) ?? '{}');
  const registry = last.value.value;
  expect(registry.agents).toHaveLength(20);
  expect(registry.agents[0].id).toBe('ag-1');
  expect(registry.agents[1].id).toBe('ag-7');
  expect(registry.log).toHaveLength(30);
  expect(world.agentWrites).toHaveLength(1);
  for (let i = 0; i < 40; i += 1) await toolCall($, 'a', 'ag-25');
  await flush(clock);
  expect(world.agentWrites).toHaveLength(2);
});

const glyphs = async (pane: Awaited<ReturnType<typeof mountPane>>) =>
  (await pane.findAll({ type: 'Text', in: 'agents-flow', text: /^[•│▼▲]$/ }))
    .map((one) => one.text)
    .join('');

test('FM-26 spinner e fluxo avançam com ui.advance e o Client não desmonta', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await $.turn.start({ text: '', turnId: 't-1' });
  await spawn($);
  await flush(clock);
  const pane = await openAgents($);
  const before = await texts(pane);
  const flowBefore = await glyphs(pane);
  expect(before).toContain('◐');
  await pane.advance(240);
  const after = await texts(pane);
  expect(after).not.toBe(before);
  expect(after).toContain('◑');
  expect(await glyphs(pane)).not.toBe(flowBefore);
  for (let i = 0; i < 30; i += 1) await pane.advance(120);
  expect(await pane.drawn({ in: 'agents-flow' })).toMatchObject({
    type: 'Box',
  });
});

test('FM-26 o tempo decorrido dos que rodam avança sem novo redesenho', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($);
  await flush(clock);
  const pane = await openAgents($);
  expect(await texts(pane)).toContain('rodando 0s');
  await pane.advance(3000);
  expect(await texts(pane)).toContain('rodando 3s');
});

async function emptyStateFor(
  $: Engine,
  on: On,
  stored: Exclude<AgentsStored, 'throws'>,
) {
  await boot($, on, newWorld({ agentsStored: stored }));
  const pane = await openAgents($);
  expect(await pane.find({ text: /painel indisponível/ })).toBeUndefined();
  expect(await texts(pane)).toContain('nenhum subagente nesta sessão ainda');
}

test('FM-27 registro malformado mostra estado vazio', ($, on) =>
  emptyStateFor($, on, 'malformed'));

test('FM-27 registro de shape anterior mostra estado vazio', ($, on) =>
  emptyStateFor($, on, 'old-shape'));

test('FM-74 registro de shape anterior mostra estado vazio', ($, on) =>
  emptyStateFor($, on, 'agents-1-registry'));

test('FM-74 registro agents-2 sem segments mostra estado vazio', ($, on) =>
  emptyStateFor($, on, 'no-segments'));

test('FM-83 registro agents-2 com segments malformado mostra estado vazio', async ($, on) => {
  await boot($, on, newWorld({ agentsStored: 'bad-segments' }));
  const shown = await texts(await openAgents($));
  expect(shown).toContain('nenhum subagente nesta sessão ainda');
  expect(shown).not.toContain('agente-sobrevivente');
});

test('FM-28 prompt e resposta do subagente não vazam para estado nem tela', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: 'SEGREDO-TEXTO', turnId: 't-1' });
  await spawn($, { prompt: 'SEGREDO-PROMPT', description: 'tarefa pública' });
  await complete($, 'ag-1', 'answer', 'SEGREDO-RESPOSTA');
  await flush(clock);
  const pane = await openAgents($);
  const screen = JSON.stringify(await pane.drawn({ in: 'agents-flow' }));
  expect(screen).toContain('tarefa pública');
  expect(world.agentWrites.length).toBeGreaterThan(0);
  expect(world.agentWrites.join('')).not.toContain('SEGREDO');
  expect(screen).not.toContain('SEGREDO');
});

const lastRegistry = (world: World) =>
  JSON.parse(world.agentWrites.at(-1) ?? '{}').value.value;

test('FM-29 reconcile não acrescenta agente encerrado com o registro cheio', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  for (let i = 0; i < 20; i += 1) await spawn($);
  await flush(clock);
  world.listed = [
    { id: 'ghost', type: 'fantasma', description: 'x', status: 'completed' },
    { id: 'live', type: 'vivo', description: 'y', status: 'running' },
  ];
  await $.tool.call({ tool: 'Bash', command: 'git status' });
  await flush(clock);
  const ids = lastRegistry(world).agents.map(
    (agent: { id: string }) => agent.id,
  );
  expect(ids).not.toContain('ghost');
  expect(ids).toContain('live');
  expect(ids).toHaveLength(20);
  expect(ids).not.toContain('ag-1');
});

test('FM-30 rajada acima do teto mantém os eventos mais novos', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await flush(clock);
  for (let i = 0; i < 650; i += 1) await toolCall($, 'a', 'ag-1');
  await flush(clock);
  expect(lastRegistry(world).agents[0].toolCount).toBe(500);
});

test('FM-31 /clear zera a lista de agentes', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($);
  await flush(clock);
  await $.session.end({
    reason: 'clear',
    sessionId: 'test-session',
    resume: { id: 'x' },
  });
  await clock.settle();
  const shown = await texts(await openAgents($));
  expect(shown).toContain('nenhum subagente nesta sessão ainda');
});

test('FM-32 description longa é cortada ao gravar', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($, { description: 'x'.repeat(400) });
  await flush(clock);
  expect(lastRegistry(world).agents[0].description).toHaveLength(120);
});

const listIdle = (...ids: string[]): AgentInfo[] =>
  ids.map((id) => ({
    id,
    type: 'worker',
    description: 'editar o painel',
    status: 'idle',
  }));

async function reconcileWith(
  $: Engine,
  clock: Clock,
  world: World,
  listed: AgentInfo[],
): Promise<void> {
  world.listed = listed;
  await $.tool.call({ tool: 'Bash', command: 'git status' });
  await flush(clock);
}

const hasIdleCard = (shown: string): boolean => /^ocioso$/m.test(shown);

async function stageTexts($: Engine): Promise<string> {
  const pane = await openAgents($);
  const shown = await texts(pane);
  await pane.unmount();
  return shown;
}

test('FM-49 concluído pelo turn.complete e listado como idle continua concluído e fora do palco', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await complete($, 'ag-1', 'answer');
  await flush(clock);
  const before = lastRegistry(world).agents;
  await clock.advance(7000);
  await reconcileWith($, clock, world, listIdle('ag-1'));
  expect(lastRegistry(world).agents[0]).toMatchObject({ status: 'completed' });
  expect(lastRegistry(world).agents).toEqual(before);
  const shown = await stageTexts($);
  expect(hasIdleCard(shown)).toBe(false);
  expect(shown).not.toMatch(/^pronto · /m);
  expect(shown).toContain(
    '1 fora do palco (concluído ou ocioso) · ver log da sessão',
  );
});

test('FM-50 teammate que fica ocioso pelo reconcile sai do palco após a volta e deixa linha no log', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await flush(clock);
  await reconcileWith($, clock, world, listIdle('ag-1'));
  const agent = lastRegistry(world).agents[0];
  expect(agent.status).toBe('idle');
  expect(agent.endedAt).not.toBeNull();
  expect(lastRegistry(world).log.at(-1)).toMatchObject({
    actor: 'worker',
    action: 'ficou ocioso',
    tone: 'muted',
  });
  expect(hasIdleCard(await stageTexts($))).toBe(true);
  await clock.advance(7000);
  const later = await stageTexts($);
  expect(hasIdleCard(later)).toBe(false);
  expect(later).toContain('1 fora do palco');
  expect(later).toMatch(/ficou ocioso/);
});

test('FM-51 agente rodando aparece antes dos encerrados e ociosos no palco', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($, { subagentType: 'alpha' });
  await spawn($, { subagentType: 'gamma' });
  await complete($, 'ag-1', 'answer');
  await flush(clock);
  await reconcileWith($, clock, world, [
    { id: 'ag-2', type: 'gamma', description: 'x', status: 'idle' },
  ]);
  await spawn($, { subagentType: 'beta' });
  await flush(clock);
  const shown = await stageTexts($);
  const at = (type: string) => shown.search(new RegExp(`^${type} · `, 'm'));
  expect(at('beta')).toBeGreaterThanOrEqual(0);
  expect(at('beta')).toBeLessThan(at('alpha'));
  expect(at('beta')).toBeLessThan(at('gamma'));
});

test('FM-52 encerrado fica no palco durante a volta, sai depois e a linha fora do palco conta certo', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($, { subagentType: 'alpha' });
  await spawn($, { subagentType: 'beta' });
  await spawn($, { subagentType: 'gamma' });
  await complete($, 'ag-1', 'answer');
  await complete($, 'ag-2', 'error');
  await flush(clock);
  await clock.advance(5000);
  const during = await stageTexts($);
  expect(during).toMatch(/^pronto · /m);
  expect(during).toMatch(/^falhou · /m);
  expect(during).not.toContain('fora do palco');
  await clock.advance(1000);
  const after = await stageTexts($);
  expect(after).not.toMatch(/^pronto · /m);
  expect(after).not.toMatch(/^falhou · /m);
  expect(after).toContain('gamma · ');
  expect(after).toContain(
    '2 fora do palco (concluídos ou ociosos) · ver log da sessão',
  );
});

test('FM-53 de volta ao lead acende com todos os subagentes ociosos e o lead rodando', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 't-1' });
  await spawn($);
  await spawn($);
  await flush(clock);
  expect(await stageTexts($)).toContain('◂');
  await reconcileWith($, clock, world, listIdle('ag-1', 'ag-2'));
  const lit = await stageTexts($);
  expect(lit).not.toContain('◂');
  expect(lit).toContain('de volta ao lead');
  await clock.advance(7000);
  const settled = await stageTexts($);
  expect(settled).not.toContain('◂');
  expect(settled).toContain('2 fora do palco');
});

test('FM-54 idle que recebe turn.start volta ao palco como rodando', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await flush(clock);
  await reconcileWith($, clock, world, listIdle('ag-1'));
  await clock.advance(7000);
  expect(await stageTexts($)).toContain('1 fora do palco');
  await $.turn.start({ text: '', turnId: 't-2', agentId: 'ag-1' });
  await flush(clock);
  expect(lastRegistry(world).agents[0]).toMatchObject({
    status: 'running',
    endedAt: null,
  });
  const back = await stageTexts($);
  expect(back).toMatch(/rodando \d+s/);
  expect(back).not.toContain('fora do palco');
});

const mountFooter = ($: Engine, modes: readonly string[] = []) =>
  $.ui.mount({
    plugin: 'painel-dev',
    surface: 'terminal',
    component: 'SessionMode',
    props: { modes },
  });

test('FM-34 rodapé verde sem alerta', async ($, on) => {
  await boot($, on, newWorld());
  const footer = await mountFooter($);
  const brand = await footer.find({ type: 'Text', text: /◆4A/ });
  expect(brand?.props.color).toBe('success');
  expect(await footer.find({ text: /PR #12 CI ⏳/ })).not.toBeUndefined();
  expect(await footer.find({ text: /falhando/ })).toBeUndefined();
});

test('FM-34 rodapé vermelho com CI falhando', async ($, on) => {
  await boot($, on, newWorld({ gh: 'fail' }));
  const footer = await mountFooter($);
  const brand = await footer.find({ type: 'Text', text: /◆4A/ });
  expect(brand?.props.color).toBe('error');
  const lead = await footer.find({ type: 'Text', text: /CI falhando/ });
  expect(lead?.props.color).toBe('error');
});

test('FM-35 rodapé leva o problema na frente e mantém os modos do engine', async ($, on) => {
  await boot($, on, newWorld({ branch: 'master' }));
  const footer = await mountFooter($, ['focus']);
  const lead = await footer.find({ type: 'Text', text: /branch protegida/ });
  expect(lead?.props.color).toBe('error');
  expect(await footer.find({ text: /focus/ })).not.toBeUndefined();
  expect(await footer.find({ text: /⎇ master/ })).not.toBeUndefined();
});

test('FM-34 contexto pesado deixa o rodapé amarelo com o texto curto', async ($, on) => {
  await boot($, on, newWorld());
  await $.session.measure({
    context: { tokens: 180_000, window: 200_000, percent: 90 },
    rateLimits: [],
    changed: ['context'],
  });
  const footer = await mountFooter($);
  const lead = await footer.find({ type: 'Text', text: /contexto 90%/ });
  expect(lead?.props.color).toBe('warning');
});

async function openUsage($: Engine) {
  const pane = await mountPane($);
  await pane.press({ key: 'tab-usage' });
  await pane.unmount();
  return mountPane($);
}

test('FM-36 aba Uso sem leitura mostra o estado vazio e "—"', async ($, on) => {
  await boot($, on, newWorld());
  const usage = await openUsage($);
  expect(
    await usage.find({ text: /Sem leitura de limites ainda/ }),
  ).not.toBeUndefined();
  expect(await usage.find({ text: /█/ })).toBeUndefined();
  expect(await usage.find({ text: /^—$/ })).not.toBeUndefined();
});

test('FM-37 aba Uso colore pela faixa e mostra percentual e renovação', async ($, on) => {
  const clock = await boot($, on, newWorld());
  const now = clock.now();
  const inTwoHours = new Date(now + (2 * 60 + 15) * 60_000).toISOString();
  await $.session.measure({
    context: { tokens: 50_000, window: 200_000, percent: 25 },
    rateLimits: [
      { kind: 'five_hour', percentUsed: 95, resetsAt: inTwoHours },
      { kind: 'seven_day', percentUsed: 40 },
    ],
    changed: ['rateLimits'],
  });
  await clock.settle();
  const usage = await openUsage($);
  const hot = await usage.find({ type: 'Text', text: /95%/ });
  const calm = await usage.find({ type: 'Text', text: /40%/ });
  expect(hot?.props.color).toBe('error');
  expect(calm?.props.color).toBe('success');
  expect(await usage.find({ text: /Janela de 5 horas/ })).not.toBeUndefined();
  expect(await usage.find({ text: /renova em 2h 15min/ })).not.toBeUndefined();
});

test('FM-38 session.measure chega à aba Uso com custo, contexto e duração', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  world.usage = {
    startedAt: clock.now() - 90 * 60_000,
    context: { window: 200_000 },
    rateLimits: [],
  };
  await $.session.measure({
    context: { tokens: 50_000, window: 200_000, percent: 25 },
    rateLimits: [],
    cost: { usd: 1.234 },
    changed: ['cost'],
  });
  await clock.settle();
  const usage = await openUsage($);
  expect(await usage.find({ text: /US\$ 1\.23/ })).not.toBeUndefined();
  expect(await usage.find({ text: /50k \/ 200k/ })).not.toBeUndefined();
  expect(await usage.find({ text: /1h 30min/ })).not.toBeUndefined();
});

test('FM-39 coleta lenta não sobrescreve o measure mais novo', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  world.usage = {
    startedAt: 0,
    context: { window: 200_000 },
    rateLimits: [],
    cost: { usd: 1 },
  };
  let release: () => void = () => undefined;
  world.statusGate = new Promise<void>((resolve) => {
    release = resolve;
  });
  void $.command.run({
    command: 'painel-status',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 100 },
  });
  await clock.settle();
  await clock.advance(10);
  await $.session.measure({
    context: { tokens: 1, window: 200_000, percent: 1 },
    rateLimits: [],
    cost: { usd: 5 },
    changed: ['cost'],
  });
  release();
  await clock.settle();
  const usage = await openUsage($);
  expect(await usage.find({ text: /US\$ 5\.00/ })).not.toBeUndefined();
  expect(await usage.find({ text: /US\$ 1\.00/ })).toBeUndefined();
});

test('FM-40 /clear zera a leitura da aba Uso', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await $.session.measure({
    context: { tokens: 1, window: 200_000, percent: 1 },
    rateLimits: [],
    cost: { usd: 3 },
    changed: ['cost'],
  });
  await $.session.end({
    reason: 'clear',
    sessionId: 'test-session',
    resume: { id: 'x' },
  });
  await clock.settle();
  const usage = await openUsage($);
  expect(await usage.find({ text: /US\$ 3\.00/ })).toBeUndefined();
  expect(
    await usage.find({ text: /Sem leitura de limites ainda/ }),
  ).not.toBeUndefined();
});

test('FM-41 rodapé antes da primeira coleta mostra "carregando…" apagado', async ($, on) => {
  mock.clock(on);
  answerWorld(on, newWorld());
  const footer = await mountFooter($);
  expect(await footer.find({ text: /sem git/ })).toBeUndefined();
  const brand = await footer.find({ type: 'Text', text: /◆4A/ });
  expect(brand?.props.dimColor).toBe(true);
  expect(await footer.find({ text: /carregando…/ })).not.toBeUndefined();
});

for (const [percent, color] of [
  [86, 'warning'],
  [92, 'warning'],
  [60, 'success'],
] as const) {
  test(`FM-42 contexto ${percent}% na aba Uso é ${color}`, async ($, on) => {
    const clock = await boot($, on, newWorld());
    await $.session.measure({
      context: { tokens: 1, window: 200_000, percent },
      rateLimits: [],
      changed: ['context'],
    });
    await clock.settle();
    const usage = await openUsage($);
    const row = await usage.find({
      type: 'Text',
      text: new RegExp(`^${percent}%$`),
    });
    expect(row?.props.color).toBe(color);
  });
}

test('FM-43 erro ao registrar comandos não quebra o início da sessão nem a coleta', async ($, on) => {
  const world = newWorld({ registerDeny: 'registro recusado' });
  const clock = mock.clock(on);
  answerWorld(on, world);
  const started = await $.session.start({
    cwd: ROOT,
    surface: null,
    isInteractive: true,
  });
  expect(started).toEqual({ cwd: ROOT });
  await clock.advance(1);
  await clock.settle();
  expect(world.statusCalls).not.toBe(0);
});

test('FM-44 erro ao gravar o contexto não descarta a leitura de uso do mesmo measure', async ($, on) => {
  const clock = await boot($, on, newWorld({ deniedKey: 'contextPercent' }));
  const measured = await $.session.measure({
    context: { tokens: 1, window: 200_000, percent: 1 },
    rateLimits: [],
    cost: { usd: 2 },
    changed: ['cost'],
  });
  expect(measured).toEqual({ changed: ['cost'] });
  await clock.settle();
  const usage = await openUsage($);
  expect(await usage.find({ text: /US\$ 2\.00/ })).not.toBeUndefined();
});

test('FM-45 PR com conflito é aviso no painel, na faixa e no rodapé', async ($, on) => {
  await boot($, on, newWorld({ mergeable: 'CONFLICTING' }));
  const pane = await mountPane($);
  const card = await pane.find({ type: 'Text', text: /com conflito de merge/ });
  expect(card?.props.color).toBe('warning');
  const footer = await mountFooter($);
  const lead = await footer.find({ type: 'Text', text: /conflito/ });
  expect(lead?.props.color).toBe('warning');
});

test('FM-46 registro com agente sem os campos lidos pelo Client mostra estado vazio', ($, on) =>
  emptyStateFor($, on, 'partial'));

const fetchCount = (world: World): number =>
  world.runs.filter((argv) => argv.includes('fetch')).length;

test('FM-47 ↻ Atualizar busca origin/master antes de contar e os gatilhos automáticos não', async ($, on) => {
  const world = newWorld({ paneOpen: true });
  const clock = await boot($, on, world);
  const pane = await mountPane($);
  await $.tool.call({ tool: 'Bash', command: 'git status' });
  await clock.advance(60_000);
  await clock.settle();
  expect(fetchCount(world)).toBe(0);
  await pane.press({ key: 'refresh' });
  await clock.settle();
  expect(fetchCount(world)).toBe(1);
  const fetchAt = world.runs.findIndex((argv) => argv.includes('fetch'));
  const countAt = world.runs.findIndex(
    (argv, index) => index > fetchAt && argv.includes('rev-list'),
  );
  expect(countAt > fetchAt).toBe(true);
});

test('FM-48 só comando git/gh de verdade dispara a coleta', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const before = world.statusCalls;
  await $.tool.call({ tool: 'Bash', command: 'grep -rn git docs' });
  await clock.advance(400);
  await clock.settle();
  expect(world.statusCalls).toBe(before);
  await $.tool.call({ tool: 'Bash', command: 'cd /repo && git status' });
  await clock.advance(400);
  await clock.settle();
  expect(world.statusCalls).toBe(before + 1);
});

const flowWorld = (patch: Partial<World> = {}): World =>
  newWorld({ paneOpen: true, ...patch });

type Pane = Awaited<ReturnType<typeof mountPane>>;

async function openFlow($: Engine): Promise<Pane> {
  const pane = await mountPane($);
  await pane.press({ key: 'tab-flow' });
  return pane;
}

const screenOf = async (pane: Pane): Promise<string> =>
  (await pane.findAll({ type: 'Text' })).map((one) => one.text).join('\n');

const SUBDIR = `${ROOT}/apps/web`;

const cwdOfRun = (world: World, ...words: string[]): string | undefined =>
  world.cwds[
    world.runs.findIndex((argv) => words.every((word) => argv.includes(word)))
  ];

const packageJson = (fields: Record<string, unknown> = {}): string =>
  JSON.stringify({
    name: 'app',
    scripts: {
      lint: 'eslint .',
      test: 'vitest',
      build: 'vite build',
      dev: 'vite',
    },
    ...fields,
  });

const qaWorld = (patch: Partial<World> = {}): World =>
  flowWorld({ packageJson: packageJson(), dirtyCount: 0, ...patch });

test('FM-55 repo Nx com pnpm oferece nx affected e os scripts, só preenchendo', async ($, on) => {
  const world = qaWorld({ files: ['pnpm-lock.yaml', 'nx.json'] });
  await boot($, on, world);
  const pane = await openFlow($);
  expect(await screenOf(pane)).toMatch(
    /Antes do commit · lint, testes e build \(pnpm \+ nx\)/,
  );
  await pane.press({ key: 'nx-affected' });
  await pane.press({ key: 'script-lint' });
  await pane.press({ key: 'script-dev' });
  expect(world.fills).toEqual([
    { text: '! pnpm exec nx affected -t lint test build' },
    { text: '! pnpm lint' },
    { text: '! pnpm dev' },
  ]);
  expectNeverSent(world);
});

test('FM-56 sem lockfile nem packageManager cai para npm run', async ($, on) => {
  const world = qaWorld();
  await boot($, on, world);
  const pane = await openFlow($);
  expect(await pane.find({ key: 'nx-affected' })).toBeUndefined();
  await pane.press({ key: 'script-test' });
  expect(world.fills).toEqual([{ text: '! npm run test' }]);
});

test('FM-57 packageManager do package.json vence o lockfile', async ($, on) => {
  const world = qaWorld({
    files: ['package-lock.json'],
    packageJson: packageJson({ packageManager: 'yarn@4.1.0' }),
  });
  await boot($, on, world);
  const pane = await openFlow($);
  await pane.press({ key: 'script-build' });
  expect(world.fills).toEqual([{ text: '! yarn build' }]);
});

test('FM-58 compose de pé oferece derrubar', async ($, on) => {
  const world = qaWorld({ files: ['compose.yaml'], stack: 'up' });
  await boot($, on, world);
  const pane = await openFlow($);
  expect(await screenOf(pane)).toMatch(/● de pé · 1 contêiner\(es\)/);
  await pane.press({ key: 'compose-down' });
  expect(world.fills).toEqual([
    { text: '! docker compose -f compose.yaml down' },
  ]);
});

test('FM-58 compose derrubado oferece subir', async ($, on) => {
  const world = qaWorld({ files: ['docker-compose.yml'] });
  await boot($, on, world);
  const pane = await openFlow($);
  expect(await screenOf(pane)).toMatch(/○ derrubada/);
  await pane.press({ key: 'compose-up' });
  expect(world.fills).toEqual([
    { text: '! docker compose -f docker-compose.yml up -d' },
  ]);
});

test('FM-58 docker falhando aparece indisponível e sem botão', async ($, on) => {
  await boot($, on, qaWorld({ files: ['compose.yaml'], stack: 'broken' }));
  const pane = await openFlow($);
  expect(await screenOf(pane)).toMatch(/\? docker indisponível/);
  expect(await pane.find({ key: 'compose-up' })).toBeUndefined();
  expect(await pane.find({ key: 'compose-down' })).toBeUndefined();
});

test('FM-59 sem package.json nem compose mostra o estado vazio', async ($, on) => {
  await boot($, on, flowWorld({ packageJson: null }));
  const pane = await openFlow($);
  expect(
    await pane.find({ text: /sem package.json nem compose na raiz do repo/ }),
  ).not.toBeUndefined();
  expect(await pane.find({ key: 'script-lint' })).toBeUndefined();
});

const UNCOMMITTED = /não commitadas?: valide antes do \/commit/;

test('FM-60 mudanças não commitadas aparecem no gate', async ($, on) => {
  await boot($, on, qaWorld({ dirtyCount: 3 }));
  const pane = await openFlow($);
  const line = await pane.find({ type: 'Text', text: UNCOMMITTED });
  expect(line?.text).toBe('3 mudanças não commitadas: valide antes do /commit');
  expect(line?.props.color).toBe('warning');
});

test('FM-60 uma mudança usa o singular e a árvore limpa não mostra a linha', async ($, on) => {
  const world = qaWorld({ dirtyCount: 1 });
  const clock = await boot($, on, world);
  const pane = await openFlow($);
  expect(
    await pane.find({ text: /^1 mudança não commitada: valide/ }),
  ).not.toBeUndefined();
  world.dirtyCount = 0;
  await $.tool.call({ tool: 'Bash', command: 'git status' });
  await flush(clock);
  expect(await pane.find({ text: UNCOMMITTED })).toBeUndefined();
});

test('FM-61 sessão numa subpasta lê package.json e compose na raiz do git', async ($, on) => {
  const world = qaWorld({ sessionRoot: SUBDIR, files: ['compose.yaml'] });
  await boot($, on, world);
  await openFlow($);
  expect(world.readPaths).toContain(`${ROOT}/package.json`);
  expect(cwdOfRun(world, 'docker')).toBe(ROOT);
  expect(world.listedPaths).toContain(`${ROOT}/.agent/Tasks/goal`);
});

test('FM-62 origin/HEAD em origin/main vira a base de contagem, log, texto e fetch', async ($, on) => {
  const world = newWorld({
    paneOpen: true,
    originHead: 'origin/main',
    remotes: ['origin/main'],
  });
  const clock = await boot($, on, world);
  const pane = await mountPane($);
  await pane.press({ key: 'tab-gitpr' });
  const runs = world.runs.map((argv) => argv.join(' '));
  expect(runs.some((run) => run.includes('HEAD...origin/main'))).toBe(true);
  expect(runs.some((run) => run.includes('origin/main..HEAD'))).toBe(true);
  expect(runs.some((run) => run.includes('origin/master'))).toBe(false);
  expect(await screenOf(pane)).toMatch(/de origin\/main/);
  await pane.press({ key: 'refresh' });
  await clock.settle();
  const fetch = world.runs.find((argv) => argv.includes('fetch'));
  expect(fetch?.slice(-2)).toEqual(['origin', 'main']);
});

test('FM-63 sem origin/HEAD a base cai para o primeiro remoto que existe', async ($, on) => {
  const world = newWorld({
    paneOpen: true,
    originHead: null,
    remotes: ['origin/develop'],
  });
  await boot($, on, world);
  const runs = world.runs.map((argv) => argv.join(' '));
  expect(runs.some((run) => run.includes('HEAD...origin/develop'))).toBe(true);
});

test('FM-63 sem remoto nenhum não conta contra ref inexistente', async ($, on) => {
  const world = newWorld({ paneOpen: true, originHead: null, remotes: [] });
  await boot($, on, world);
  const pane = await mountPane($);
  await pane.press({ key: 'tab-gitpr' });
  expect(world.runs.some((argv) => argv.includes('rev-list'))).toBe(false);
  expect(await screenOf(pane)).toMatch(/branch base indisponível/);
});

test('FM-64 o último comando do fluxo aparece no cabeçalho e o resto não o sobrescreve', async ($, on) => {
  const world = flowWorld();
  const clock = await boot($, on, world);
  await runCommandLine($, 'validate', '', 200).catch(() => undefined);
  await runCommandLine($, 'compact', '', 200).catch(() => undefined);
  await runPanel($, '');
  await flush(clock);
  const pane = await mountPane($);
  expect(
    await pane.find({ type: 'Text', text: '/validate' }),
  ).not.toBeUndefined();
  expect(await pane.find({ type: 'Text', text: '/compact' })).toBeUndefined();
});

test('FM-64 /clear esquece o último comando', async ($, on) => {
  const world = flowWorld();
  const clock = await boot($, on, world);
  await runCommandLine($, 'commit', '', 200).catch(() => undefined);
  await $.session.end({
    reason: 'clear',
    sessionId: 'test-session',
    resume: { id: 'x' },
  });
  await clock.settle();
  const pane = await mountPane($);
  expect(await pane.find({ type: 'Text', text: '/commit' })).toBeUndefined();
});

test('FM-65 sem arquivo de fluxo a aba Fluxo usa o fluxo embutido', async ($, on) => {
  const world = flowWorld();
  await boot($, on, world);
  const pane = await openFlow($);
  expect(await pane.find({ key: 'fill-plan' })).not.toBeUndefined();
  expect(await pane.find({ text: /indisponível: / })).toBeUndefined();
  expect(await screenOf(pane)).toMatch(/Opus 5.5/);
  const own = world.readPaths.indexOf(`${ROOT}/.claude/painel-dev.json`);
  const legacy = world.readPaths.indexOf(
    `${ROOT}/.claude/hooks/prompt-router.config.json`,
  );
  expect(own).toBeGreaterThan(-1);
  expect(own < legacy).toBe(true);
});

type Segment = {
  actor: string;
  turnId: string | null;
  start: number;
  end: number | null;
  reason: string | null;
};

const segmentsOf = (world: World): Segment[] => lastRegistry(world).segments;

const leadCycle = async ($: Engine, turnId: string) => {
  await $.turn.start({ text: '', turnId });
  await completeTurn($, { turnId });
};

const agentCycle = async ($: Engine, agentId: string, turnId: string) => {
  await $.turn.start({ text: '', turnId, agentId });
  await completeTurn($, { agentId, turnId });
};

test('FM-75 segmento do subagente abre no turn.start e fecha no turn.complete', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  const startedAt = clock.now();
  await $.turn.start({ text: '', turnId: 't-a', agentId: 'ag-1' });
  await flush(clock);
  expect(segmentsOf(world)).toEqual([
    {
      actor: 'ag-1',
      turnId: 't-a',
      start: startedAt,
      end: null,
      reason: null,
    },
  ]);
  await clock.advance(1500);
  const completedAt = clock.now();
  await completeTurn($, { agentId: 'ag-1', turnId: 't-a' });
  await flush(clock);
  expect(segmentsOf(world)).toEqual([
    {
      actor: 'ag-1',
      turnId: 't-a',
      start: startedAt,
      end: completedAt,
      reason: 'answer',
    },
  ]);
  expect(completedAt - startedAt).toBeGreaterThanOrEqual(1900);
});

test('FM-76 complete sem start usa at - durationMs', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await clock.advance(10_000);
  await completeTurn($, { agentId: 'ag-1', turnId: 't-9', durationMs: 4000 });
  await flush(clock);
  const segment = must(segmentsOf(world)[0]);
  expect(segmentsOf(world)).toHaveLength(1);
  expect((segment.end ?? 0) - segment.start).toBe(4000);
  expect(segment.start).toBeGreaterThanOrEqual(0);
  expect(segment.turnId).toBe('t-9');
});

test('FM-77 o lead soma tokens e turnCount a cada turno', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await leadCycle($, 't-1');
  await leadCycle($, 't-2');
  await agentCycle($, 'ag-1', 't-a1');
  await agentCycle($, 'ag-1', 't-a2');
  await flush(clock);
  expect(lastRegistry(world).lead).toMatchObject({
    tokensIn: 20,
    tokensOut: 10,
    turnCount: 2,
  });
  expect(must(lastRegistry(world).agents[0]).turnCount).toBe(2);
});

test('FM-78 o turnId do lead é gravado no start e limpo no complete', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 't-lead' });
  await flush(clock);
  expect(lastRegistry(world).lead.turnId).toBe('t-lead');
  await completeTurn($, { turnId: 't-lead' });
  await flush(clock);
  expect(lastRegistry(world).lead.turnId).toBeNull();
});

test('FM-79 complete com outro turnId não fecha o segmento errado', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 't-1' });
  await completeTurn($, { turnId: 't-2' });
  await flush(clock);
  const segments = segmentsOf(world);
  expect(segments).toHaveLength(2);
  expect(segments[0]).toMatchObject({ turnId: 't-1', end: null });
  const other = must(segments[1]);
  expect(other.turnId).toBe('t-2');
  expect(other.end).not.toBeNull();
});

test('FM-80 poda por ator em 12 segmentos e mantém os mais novos', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  for (let i = 1; i <= 15; i += 1) await leadCycle($, `t-${i}`);
  await flush(clock);
  const lead = segmentsOf(world).filter((one) => one.actor === 'lead');
  expect(lead).toHaveLength(12);
  expect(must(lead[0]).turnId).toBe('t-4');
  expect(lead.at(-1)?.turnId).toBe('t-15');
});

test('FM-81 poda total em 150 segmentos', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  for (let i = 0; i < 14; i += 1) await spawn($);
  for (let agent = 1; agent <= 14; agent += 1)
    for (let cycle = 1; cycle <= 12; cycle += 1)
      await agentCycle($, `ag-${agent}`, `t-${agent}-${cycle}`);
  await flush(clock);
  const segments = segmentsOf(world);
  const perActor = new Map<string, number>();
  for (const one of segments)
    perActor.set(one.actor, (perActor.get(one.actor) ?? 0) + 1);
  expect(segments).toHaveLength(150);
  expect(Math.max(...perActor.values())).toBeLessThanOrEqual(12);
  expect(segments.at(-1)?.actor).toBe('ag-14');
});

test('FM-81 poda total preserva o segmento aberto do lead', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 't-open' });
  for (let i = 0; i < 14; i += 1) await spawn($);
  for (let agent = 1; agent <= 14; agent += 1)
    for (let cycle = 1; cycle <= 12; cycle += 1)
      await agentCycle($, `ag-${agent}`, `t-${agent}-${cycle}`);
  await flush(clock);
  const segments = segmentsOf(world);
  expect(segments).toHaveLength(150);
  expect(segments).toContainEqual(
    expect.objectContaining({ actor: 'lead', turnId: 't-open', end: null }),
  );
});

test('FM-82 agente descartado por excesso leva os segmentos junto', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  for (let i = 0; i < 21; i += 1) await spawn($);
  await agentCycle($, 'ag-1', 't-1');
  await leadCycle($, 't-lead');
  await flush(clock);
  const ids: string[] = lastRegistry(world).agents.map(
    (agent: { id: string }) => agent.id,
  );
  const actors = new Set(segmentsOf(world).map((one) => one.actor));
  expect(ids).toHaveLength(20);
  expect(ids).not.toContain('ag-1');
  expect(actors).toContain('lead');
  expect([...actors].every((one) => one === 'lead' || ids.includes(one))).toBe(
    true,
  );
});

test('FM-84 a barra da aba Uso limita o percentual fora de 0..100', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await $.session.measure({
    context: { tokens: 50_000, window: 200_000, percent: 25 },
    rateLimits: [
      { kind: 'five_hour', percentUsed: 130 },
      { kind: 'seven_day', percentUsed: -20 },
      { kind: 'spend_limit', percentUsed: 40 },
    ],
    changed: ['rateLimits'],
  });
  await clock.settle();
  const usage = await openUsage($);
  const count = (text: string, glyph: string) => text.split(glyph).length - 1;
  const over = (await usage.find({ type: 'Text', text: /130%/ }))?.text ?? '';
  const under = (await usage.find({ type: 'Text', text: /-20%/ }))?.text ?? '';
  const mid = (await usage.find({ type: 'Text', text: /40%/ }))?.text ?? '';
  expect([count(over, '█'), count(over, '░')]).toEqual([16, 0]);
  expect([count(under, '█'), count(under, '░')]).toEqual([0, 16]);
  expect(mid).toContain('██████░░░░░░░░░░');
});

test('FM-85 segundo start do mesmo ator fecha o segmento anterior', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 't-1' });
  await clock.advance(50);
  await $.turn.start({ text: '', turnId: 't-2' });
  await flush(clock);
  const first = must(segmentsOf(world)[0]);
  const second = must(segmentsOf(world)[1]);
  expect(segmentsOf(world)).toHaveLength(2);
  expect(first.end).toBe(second.start);
  expect(first.reason).toBe('superseded');
  expect(second.end).toBeNull();
  expect(segmentsOf(world).filter((one) => one.end === null)).toHaveLength(1);
});

test('FM-86 agente achado só pelo reconcile nasce sem segmento', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await reconcileWith($, clock, world, listIdle('ag-x'));
  expect(lastRegistry(world).agents[0]).toMatchObject({
    id: 'ag-x',
    turnCount: 0,
  });
  expect(segmentsOf(world)).toEqual([]);
});

test('FM-87 reconcile que encerra o agente fecha o segmento aberto', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await $.turn.start({ text: '', turnId: 't-1', agentId: 'ag-1' });
  await flush(clock);
  expect(must(segmentsOf(world)[0]).end).toBeNull();
  await reconcileWith($, clock, world, [
    { id: 'ag-1', type: 'worker', description: 'x', status: 'killed' },
  ]);
  const segment = must(segmentsOf(world)[0]);
  expect(segment.end).not.toBeNull();
  expect(segment.end).toBe(must(lastRegistry(world).agents[0]).endedAt);
  expect(segment.reason).toBe('killed');
});

test('FM-88 complete de turno já fechado atualiza o segmento em vez de duplicar', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await $.turn.start({ text: '', turnId: 't-a', agentId: 'ag-1' });
  await flush(clock);
  await reconcileWith($, clock, world, [
    { id: 'ag-1', type: 'worker', description: 'x', status: 'killed' },
  ]);
  expect(must(segmentsOf(world)[0]).reason).toBe('killed');
  await completeTurn($, { agentId: 'ag-1', turnId: 't-a' });
  await flush(clock);
  const same = segmentsOf(world).filter(
    (one) => one.actor === 'ag-1' && one.turnId === 't-a',
  );
  expect(same).toHaveLength(1);
  expect(must(same[0]).reason).toBe('answer');
});

const SESSION_TITLE = /Sessão · agentes, tempo e consumo/;
const BAR = /[█░]{20,}/;
const PANEL_TITLE = 'Painel Dev';

async function openSession($: Engine, patch: PanePatch = {}): Promise<Pane> {
  const first = await mountPane($);
  await first.press({ key: 'tab-session' });
  await first.unmount();
  return mountPaneWith($, patch);
}

const BLOCKS = [
  ['session-stage', 'Palco da sessão'],
  ['session-timeline', 'Timeline da sessão'],
  ['session-visibility', 'Quem vê o quê'],
  ['session-log', 'Log da sessão'],
] as const;

async function blockTexts(
  pane: Pane,
  block: (typeof BLOCKS)[number][0],
  isClient = true,
): Promise<string[]> {
  const found = await pane.findAll(
    isClient ? { type: 'Text', in: 'session-board' } : { type: 'Text' },
  );
  const all = found.map((one) => one.text);
  const titles = BLOCKS.map(([, title]) => title);
  const own = must(titles[BLOCKS.findIndex(([key]) => key === block)]);
  const start = all.indexOf(own);
  const next = all.findIndex(
    (text, index) => index > start && titles.includes(text as never),
  );
  return all.slice(start, next === -1 ? undefined : next);
}

const barOf = (rows: string[], label: string): string | undefined => {
  const row = rows.find((text) => text.startsWith(label));
  return row === undefined ? undefined : BAR.exec(row)?.[0];
};

const count = (text: string | undefined, glyph: string): number =>
  (text ?? '').split(glyph).length - 1;

async function seedLeadTurn($: Engine, clock: Clock): Promise<void> {
  await $.turn.start({ text: '', turnId: 't-1' });
  await clock.advance(5000);
  await completeTurn($, { turnId: 't-1' });
  await flush(clock);
}

test('FM-90 a aba Sessão salva é restaurada ao reabrir', async ($, on) => {
  await boot($, on, newWorld());
  const first = await mountPane($);
  await first.press({ key: 'tab-session' });
  await first.unmount();
  const reopened = await mountPane($);
  expect(await reopened.find({ text: SESSION_TITLE })).not.toBeUndefined();
  expect(await reopened.find({ text: /Agentes da sessão/ })).toBeUndefined();
});

test("FM-90 valor salvo desconhecido ('sessao') cai na aba Agentes", async ($, on) => {
  await boot($, on, newWorld({ forcedTab: 'sessao' }));
  const pane = await mountPane($);
  expect(await pane.find({ text: /Agentes da sessão/ })).not.toBeUndefined();
  expect(await pane.find({ text: /painel indisponível/ })).toBeUndefined();
});

test('FM-91 o registro de agentes é lido na aba Sessão', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($, { subagentType: 'alfa', description: 'tarefa pública' });
  await flush(clock);
  const pane = await openSession($);
  const board = (await pane.findAll({ type: 'Text', in: 'session-board' })).map(
    (one) => one.text,
  );
  expect(
    board.some((text) => /alfa/.test(text) && /tarefa pública/.test(text)),
  ).toBe(true);
});

test('FM-92 ator sem segmento aparece como "sem dado"', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await seedLeadTurn($, clock);
  await reconcileWith($, clock, world, [
    { id: 'ag-9', type: 'explorer', description: 'x', status: 'idle' },
  ]);
  const pane = await openSession($);
  const rows = await blockTexts(pane, 'session-timeline');
  const row = rows.find((text) => text.startsWith('explorer'));
  expect(row).toMatch(/sem dado/);
  expect(row).not.toContain('█');
  expect(count(barOf(rows, 'lead'), '█')).toBeGreaterThan(0);
});

test('FM-93 segmento aberto estende até o agora', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($);
  await clock.advance(10_000);
  await complete($, 'ag-1', 'answer');
  await clock.advance(20_000);
  await $.turn.start({ text: '', turnId: 't-lead' });
  await flush(clock);
  const pane = await openSession($);
  const before = await blockTexts(pane, 'session-timeline');
  const leadBefore = barOf(before, 'lead');
  const agentBefore = barOf(before, 'worker');
  expect(leadBefore?.endsWith('█')).toBe(true);
  expect(agentBefore?.startsWith('█')).toBe(true);
  expect(leadBefore?.startsWith('░')).toBe(true);
  for (let i = 0; i < 30; i += 1) await pane.advance(1000);
  const after = await blockTexts(pane, 'session-timeline');
  expect(barOf(after, 'lead')?.endsWith('█')).toBe(true);
  expect(count(barOf(after, 'worker'), '█')).toBeLessThan(
    count(agentBefore, '█'),
  );
});

test('FM-94 timeline vira lista abaixo de 40 colunas', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await seedLeadTurn($, clock);
  const narrow = await openSession($, { bodyColumns: 39 });
  const rows = await blockTexts(narrow, 'session-timeline');
  expect(rows.some((text) => BAR.test(text))).toBe(false);
  expect(rows.some((text) => /1 turno/.test(text))).toBe(true);
  await narrow.unmount();
  const wide = await mountPaneWith($, { bodyColumns: 40 });
  const bars = await blockTexts(wide, 'session-timeline');
  expect(bars.some((text) => BAR.test(text))).toBe(true);
});

test('FM-95 duas colunas só a partir de 96', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await seedLeadTurn($, clock);
  const stacked = await openSession($, { bodyColumns: 95 });
  const stackedBar = barOf(
    await blockTexts(stacked, 'session-timeline'),
    'lead',
  );
  expect(stackedBar).toHaveLength(78);
  await stacked.unmount();
  const split = await mountPaneWith($, { bodyColumns: 96 });
  const splitBar = barOf(await blockTexts(split, 'session-timeline'), 'lead');
  expect(splitBar).toHaveLength(30);
});

test('FM-154 o teto de 98 colunas do painel docado já desenha duas colunas', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await seedLeadTurn($, clock);
  const docked = await openSession($, { bodyColumns: 98 });
  const bar = barOf(await blockTexts(docked, 'session-timeline'), 'lead');
  expect(bar).toHaveLength(31);
});

test('FM-96 nenhum texto de prompt ou resposta aparece', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: 'SEGREDO-TEXTO', turnId: 't-1' });
  await spawn($, { prompt: 'SEGREDO-PROMPT', description: 'tarefa pública' });
  await complete($, 'ag-1', 'answer', 'SEGREDO-RESPOSTA');
  await flush(clock);
  const pane = await openSession($);
  expect(
    JSON.stringify(await pane.drawn({ in: 'session-board' })),
  ).not.toContain('SEGREDO');
  expect(world.agentWrites.join('')).not.toContain('SEGREDO');
  const quadro = await blockTexts(pane, 'session-visibility');
  const head = /^(lead|worker)\s+[█░]{12} in \S+ · out \S+$/;
  const counts = /^\s+\d+ turnos? · \d+ passos? · \d+ ferr\.$/;
  const rest = quadro.filter((text) => text !== 'Quem vê o quê');
  expect(rest.every((text) => head.test(text) || counts.test(text))).toBe(true);
  expect(rest.filter((text) => head.test(text))).toHaveLength(2);
  expect(rest.filter((text) => counts.test(text))).toHaveLength(2);
  expect(quadro.join('\n')).not.toContain('tarefa pública');
  expect((await blockTexts(pane, 'session-stage')).join('\n')).toContain(
    'tarefa pública',
  );
});

test('FM-97 pedido cheio respeita o teto de 45% e o piso de 24', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  await runPanel($, 'cheio', 200);
  expect(world.opens.at(-1)).toMatchObject({
    title: PANEL_TITLE,
    columns: 90,
    rows: 500,
  });
  await runPanel($, 'cheio', 100);
  expect(world.opens.at(-1)?.columns).toBe(45);
  await runPanel($, 'cheio', 40);
  expect(world.opens.at(-1)?.columns).toBe(24);
});

test('FM-97 pedido cheio sem largura conhecida só pede rows', async ($, on) => {
  const world = newWorld({ sizeStored: 'normal' });
  const clock = await boot($, on, world);
  const pane = await mountPane($);
  await pane.press({ key: 'size' });
  await flush(clock);
  expect(world.opens.at(-1)?.rows).toBe(500);
  expect(world.opens.at(-1)?.columns).toBeUndefined();
  await runPanel($, 'normal', 200);
  await pane.press({ key: 'size' });
  await flush(clock);
  expect(world.opens.at(-1)).toMatchObject({ columns: 90, rows: 500 });
  await startSession($, clock);
  await pane.press({ key: 'size' });
  await flush(clock);
  await pane.press({ key: 'size' });
  await flush(clock);
  expect(world.opens.at(-1)?.rows).toBe(500);
  expect(world.opens.at(-1)?.columns).toBeUndefined();
});

test('FM-98 /painel sessao abre na aba Sessão', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  const out = await runPanel($, 'sessao');
  expect(out.text).toBe('Painel aberto na aba Sessão.');
  expect(world.opens).toHaveLength(1);
  const pane = await mountPane($);
  expect(await pane.find({ text: SESSION_TITLE })).not.toBeUndefined();
  for (const variant of ['sessão', 'SESSAO'])
    expect((await runPanel($, variant)).text).toBe(
      'Painel aberto na aba Sessão.',
    );
});

test('FM-99 /painel cheio grava full e pede tamanho', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  const out = await runPanel($, 'cheio', 200);
  expect(out.text).toContain('Painel em tamanho cheio (pedido ao engine).');
  const pane = await mountPane($);
  expect(await pane.find({ text: /⤡ Normal/ })).not.toBeUndefined();
  expect(world.opens.at(-1)).toMatchObject({ columns: 90, rows: 500 });
});

test('FM-99 com o painel aberto, trocar tamanho fecha antes de abrir', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  await runPanel($, 'sessao');
  expect(world.closes).toEqual([]);
  await runPanel($, 'cheio');
  expect(world.closes).toEqual(['painel']);
  expect(world.opens).toHaveLength(2);
  expect(world.opens.map((open) => open.focus)).toEqual([undefined, undefined]);
  expect(world.paneEvents).toEqual(['open', 'close', 'open']);
  expect(world.paneOpen).toBe(true);
});

test('FM-99 normal sem painel aberto não chama ui.close', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  await runPanel($, 'normal');
  expect(world.closes).toEqual([]);
  expect(world.opens).toHaveLength(1);
});

test('FM-100 argumento desconhecido não muda a aba e lista os válidos', async ($, on) => {
  await boot($, on, newWorld());
  const first = await mountPane($);
  await first.press({ key: 'tab-gitpr' });
  await first.unmount();
  const out = await runPanel($, 'xyz');
  expect(out.text).toContain('Argumento desconhecido "xyz"');
  expect(out.text).toContain(
    'uso, agentes, sessao, git, fluxo, guia, cheio, normal',
  );
  const pane = await mountPane($);
  expect(await pane.find({ text: /Árvore de trabalho/ })).not.toBeUndefined();
});

test('FM-101 painel-tamanho alterna do cheio padrão para normal e volta', async ($, on) => {
  const world = newWorld();
  await boot($, on, world);
  const opened = await runPanel($, '');
  expect(opened.text).toBe('Painel Dev aberto.');
  expect(world.opens.at(-1)).toMatchObject({ columns: 90, rows: 500 });
  const first = await runCommandLine($, 'painel-tamanho', '', 200);
  expect(first.text).toBe('Painel em tamanho normal.');
  expect(world.opens.at(-1)?.columns).toBeUndefined();
  expect(world.opens.at(-1)?.rows).toBeUndefined();
  const pane = await mountPane($);
  expect(await pane.find({ text: /⤢ Expandir/ })).not.toBeUndefined();
  await pane.unmount();
  const second = await runCommandLine($, 'painel-tamanho', '', 200);
  expect(second.text).toContain('Painel em tamanho cheio (pedido ao engine).');
  expect(world.opens.at(-1)).toMatchObject({ columns: 90, rows: 500 });
  expect(world.opens.map((open) => open.focus)).toEqual([
    undefined,
    undefined,
    undefined,
  ]);
  const again = await mountPane($);
  expect(await again.find({ text: /⤡ Normal/ })).not.toBeUndefined();
});

type Drawn = { texts: string[]; types: string[] };

function collect(node: unknown, drawn: Drawn): Drawn {
  if (typeof node === 'string') drawn.texts.push(node);
  else if (Array.isArray(node)) for (const child of node) collect(child, drawn);
  else if (typeof node === 'object' && node !== null) {
    const element = node as {
      type?: unknown;
      children?: unknown;
      props?: { children?: unknown };
    };
    drawn.types.push(String(element.type));
    collect(element.children ?? element.props?.children, drawn);
  }
  return drawn;
}

test('FM-102 com clientFault a aba Sessão desenha a timeline estática', () => {
  const agent = { ...SURVIVOR, type: 'alfa' };
  const segment = {
    actor: agent.id,
    turnId: 't-1',
    start: 0,
    end: 4000,
    reason: 'answer',
  };
  const registry = { ...emptyRegistry(), agents: [agent], segments: [segment] };
  const view = SessionBoardView({
    ui: {
      Box: 'Box',
      Text: 'Text',
      Client: 'Client',
      Button: 'Button',
      Input: 'Input',
    },
    columns: 96,
    rows: 500,
    placement: 'dock',
    isFocused: true,
    viewAgentId: null,
    actions: {},
    data: {
      agents: registry,
      flowConfig: null,
      clientFault: 'sem espaço',
      canAbortLead: false,
      now: 5000,
    },
  } as never);
  const drawn = collect(view, { texts: [], types: [] });
  expect(drawn.texts.join('\n')).toContain('animação indisponível: sem espaço');
  expect(drawn.texts.some((text) => /^alfa\s+[█░]{30}$/.test(text))).toBe(true);
  expect(drawn.types).not.toContain('Client');
});

test('FM-103 sem foco mostra a dica de teclas', async ($, on) => {
  await boot($, on, newWorld());
  const unfocused = await mountPaneWith($, { isFocused: false });
  expect(
    await unfocused.find({ text: /ctrl\+x tab para usar as teclas/ }),
  ).not.toBeUndefined();
  await unfocused.unmount();
  const focused = await mountPane($);
  expect(
    await focused.find({ text: /ctrl\+x tab para usar as teclas/ }),
  ).toBeUndefined();
});

test('FM-104 cabeçalho mostra concedido e a nota do pedido', async ($, on) => {
  await boot($, on, newWorld({ sizeStored: 'normal' }));
  const normal = await mountPane($);
  expect(await normal.find({ text: /100×40 · docado/ })).not.toBeUndefined();
  expect(await normal.find({ text: /pedido ao engine/ })).toBeUndefined();
  expect(await normal.find({ text: /⤢ Expandir/ })).not.toBeUndefined();
  await normal.unmount();
  await runPanel($, 'cheio');
  const full = await mountPane($);
  expect(
    await full.find({
      text: 'pedido ao engine; se o tamanho não mudar, vale o que você já definiu: ajuste com ctrl+x ←',
    }),
  ).not.toBeUndefined();
  await full.unmount();
  const inline = await mountPaneWith($, {
    placement: 'inline',
    bodyColumns: 60,
  });
  expect(await inline.find({ text: /60×40 · inline/ })).not.toBeUndefined();
});

test('FM-105 o agora da timeline avança sem redesenho e o Client não desmonta', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await $.turn.start({ text: '', turnId: 't-1' });
  await spawn($, { subagentType: 'alfa' });
  await flush(clock);
  const pane = await openSession($);
  const stage = async () =>
    (await blockTexts(pane, 'session-stage')).join('\n');
  expect(await stage()).toMatch(/^lead · .* · rodando 0s/m);
  expect(await stage()).toMatch(/^alfa · .* · rodando 0s/m);
  await pane.advance(3000);
  expect(await stage()).toMatch(/^lead · .* · rodando 3s/m);
  expect(await stage()).toMatch(/^alfa · .* · rodando 3s/m);
  for (let i = 0; i < 30; i += 1) await pane.advance(1000);
  expect(await pane.drawn({ in: 'session-board' })).toMatchObject({
    type: 'Box',
  });
});

test("FM-106 placement 'widget' vira dock", async ($, on) => {
  await boot($, on, newWorld());
  const pane = await mountPaneWith($, { placement: 'widget' });
  expect(await pane.find({ text: /docado/ })).not.toBeUndefined();
  expect(await pane.find({ text: /painel indisponível/ })).toBeUndefined();
});

test('FM-107 ui.close rejeitado não impede o open', async ($, on) => {
  const world = newWorld({ closeDeny: 'sem close' });
  await boot($, on, world);
  await runPanel($, 'sessao');
  const out = await runPanel($, 'cheio');
  expect(out.text).toContain('Painel em tamanho cheio (pedido ao engine).');
  expect(world.opens).toHaveLength(2);
});

test('FM-108 abas na ordem e com hotkeys 1 a 6', async ($, on) => {
  await boot($, on, newWorld());
  const pane = await mountPane($);
  const tabs = (await pane.findAll({ type: 'Button' }))
    .filter((button) => /^tab-/.test(button.key ?? ''))
    .map((button) => [button.key, button.props?.hotkey]);
  expect(tabs).toEqual([
    ['tab-usage', '1'],
    ['tab-agents', '2'],
    ['tab-session', '3'],
    ['tab-gitpr', '4'],
    ['tab-flow', '5'],
    ['tab-guide', '6'],
  ]);
});

test('FM-109 tail do log respeita o espaço concedido', async ($, on) => {
  const clock = await boot($, on, newWorld());
  for (let i = 1; i <= 35; i += 1) await spawn($, { subagentType: `t${i}` });
  await flush(clock);
  const cases = [
    { bodyColumns: 80, bodyRows: 10, lines: 5 },
    { bodyColumns: 80, bodyRows: 40, lines: 12 },
    { bodyColumns: 100, bodyRows: 40, lines: 24 },
    { bodyColumns: 100, bodyRows: 70, lines: 30 },
  ];
  for (const { bodyColumns, bodyRows, lines } of cases) {
    const pane = await openSession($, {
      bodyColumns,
      scroll: { offset: 0, bodyRows },
    });
    const shown = (await blockTexts(pane, 'session-log')).filter((text) =>
      /delegou/.test(text),
    );
    expect(shown).toHaveLength(lines);
    expect(shown.at(-1)).toContain('→ t35');
    await pane.unmount();
  }
});

test('FM-89 barra do quadro é proporcional ao maior total', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await spawn($, { subagentType: 'alfa' });
  await spawn($, { subagentType: 'beta' });
  await complete($, 'ag-1', 'answer');
  await complete($, 'ag-1', 'answer');
  await complete($, 'ag-2', 'answer');
  await flush(clock);
  const pane = await openSession($);
  const rows = await blockTexts(pane, 'session-visibility');
  const meterOf = (label: string) =>
    /[█░]{12}/.exec(rows.find((text) => text.startsWith(label)) ?? '')?.[0];
  expect(meterOf('alfa')).toBe('█'.repeat(12));
  expect(meterOf('beta')).toBe(`${'█'.repeat(6)}${'░'.repeat(6)}`);
  expect(meterOf('lead')).toBe('░'.repeat(12));
});

test('FM-147 segmento aberto de ator inativo não acompanha o agora da coleta', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await $.turn.start({ text: '', turnId: 't-1' });
  await clock.advance(5000);
  await completeTurn($, { turnId: 't-2' });
  await flush(clock);
  const first = await openSession($);
  const before = barOf(await blockTexts(first, 'session-timeline'), 'lead');
  expect(count(before, '█')).toBeGreaterThan(0);
  await first.unmount();
  await clock.advance(120_000);
  await clock.settle();
  const second = await mountPaneWith($, {});
  const rows = await blockTexts(second, 'session-timeline');
  const after = barOf(rows, 'lead');
  expect(after?.endsWith('░')).toBe(true);
  expect(count(after, '█')).toBeLessThanOrEqual(count(before, '█'));
  expect((await blockTexts(second, 'session-stage')).join('\n')).toMatch(
    /^lead · .* · ocioso/m,
  );
});

test('FM-148 sem ler o estado de size os comandos ainda abrem o painel', async ($, on) => {
  const world = newWorld({ deniedGetKey: 'size' });
  await boot($, on, world);
  const panel = await runPanel($, '');
  expect(panel.text).toBe('Painel Dev aberto.');
  expect(world.opens).toHaveLength(1);
  const session = await runCommandLine($, 'painel-sessao', '', 200);
  expect(session.text).toBe('Painel aberto na aba Sessão.');
  expect(world.opens).toHaveLength(2);
  const size = await runCommandLine($, 'painel-tamanho', '', 200);
  expect(size.text).toBe('Painel em tamanho normal.');
  expect(world.opens).toHaveLength(3);
  expect(world.paneOpen).toBe(true);
});

const FLOW_CONFIG = JSON.stringify({
  commands: {
    plan: { model: 'fable', use: 'planejar' },
    spec: { model: 'opus', use: 'especificar' },
    task: { model: 'opus', use: 'implementar' },
    validate: { model: 'sonnet', use: 'validar' },
    commit: { model: 'haiku', use: 'commitar' },
    pr: { model: 'sonnet', use: 'abrir PR' },
    debug: { model: 'opus', use: 'depurar' },
  },
  complexity: {
    levels: {
      S: { effort: 'fx-baixo', when: 'pequena' },
      M: { effort: 'fx-medio', when: 'média' },
      L: { effort: 'fx-alto', when: 'grande' },
    },
  },
});

const sendWorld = (patch: Partial<World> = {}): World =>
  flowWorld({ routerConfig: FLOW_CONFIG, ...patch });

async function openGitPr($: Engine): Promise<Pane> {
  const pane = await mountPane($);
  await pane.press({ key: 'tab-gitpr' });
  return pane;
}

type PortsLog = {
  asks: { question: string; header: string; options: string[] }[];
  runs: { command: string; args: string }[];
  fills: string[];
  toasts: string[];
};

function fakePorts(
  answers: (string | null)[],
  runError: string | null = null,
): { ports: SendPorts; log: PortsLog } {
  const log: PortsLog = { asks: [], runs: [], fills: [], toasts: [] };
  const ports: SendPorts = {
    ask: async (question, options) => {
      log.asks.push({
        question,
        header: options.header,
        options: options.options,
      });
      const answer = answers.shift() ?? null;
      if (answer === null) throw new Error('dismissed');
      return answer;
    },
    run: async (command, args) => {
      log.runs.push({ command, args });
      if (runError !== null) throw new Error(runError);
    },
    fill: async (text) => {
      log.fills.push(text);
    },
    toast: (text) => {
      log.toasts.push(text);
    },
  };
  return { ports, log };
}

const NOT_LEAD = { isLeadRunning: false };

test('FM-110 parseSlash só entende slash em minúsculas', () => {
  expect(parseSlash('! pnpm local test')).toBeNull();
  expect(parseSlash('ajustar filtro')).toBeNull();
  expect(parseSlash('')).toBeNull();
  expect(parseSlash('/Task x')).toBeNull();
  expect(parseSlash('/task ajustar filtro')).toEqual({
    command: 'task',
    args: 'ajustar filtro',
  });
  expect(parseSlash('  /plan ')).toEqual({ command: 'plan', args: '' });
});

test('FM-111 canSend só aceita a lista fechada', () => {
  for (const text of ['/debug', '/painel', '/debug x', '! ls', '/'])
    expect(canSend(text)).toBe(false);
  for (const text of [
    '/validate',
    '/commit',
    '/pr review',
    '/review',
    '/spec E11',
    '/task ajustar filtro',
  ])
    expect(canSend(text)).toBe(true);
});

test('FM-112 Enviar roda o comando certo e não preenche', async ($, on) => {
  const world = sendWorld({ askAnswers: ['Enviar'] });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/validate' });
  expect(world.commandRuns).toEqual([{ command: 'validate', args: '' }]);
  expect(world.fills).toEqual([]);
  expect(world.submits).toBe(0);
});

test('FM-113 Só preencher e texto de Other preenchem sem rodar', async ($, on) => {
  const world = sendWorld({ askAnswers: ['Só preencher', 'outra coisa'] });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/validate' });
  await pane.press({ key: '/validate' });
  expect(world.asks).toHaveLength(2);
  expect(world.fills).toEqual([{ text: '/validate' }, { text: '/validate' }]);
  expect(world.commandRuns).toEqual([]);
  expect(world.submits).toBe(0);
});

test('FM-114 dispensar o diálogo não roda nem preenche', async ($, on) => {
  const world = sendWorld({ askAnswers: [null] });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/validate' });
  expect(world.asks).toHaveLength(1);
  expect(world.commandRuns).toEqual([]);
  expect(world.fills).toEqual([]);
  expect(world.submits).toBe(0);
});

test('FM-115 comando fora da lista só preenche, sem diálogo', async ($, on) => {
  const world = sendWorld();
  await boot($, on, world);
  const pane = await openFlow($);
  await pane.press({ key: 'fill-debug' });
  expect(world.fills).toEqual([{ text: '/debug ' }]);
  expectNeverSent(world);
  const { ports, log } = fakePorts([]);
  expect(await confirmAndRun(ports, '/debug x', NOT_LEAD)).toBe('filled');
  expect(log).toMatchObject({ asks: [], runs: [], fills: ['/debug x'] });
});

test('FM-116 texto de shell não abre diálogo nem roda', async () => {
  const { ports, log } = fakePorts(['Enviar']);
  const outcome = await confirmAndRun(ports, '! pnpm local up', NOT_LEAD);
  expect(outcome).toBe('filled');
  expect(log.asks).toEqual([]);
  expect(log.runs).toEqual([]);
  expect(log.fills).toEqual(['! pnpm local up']);
});

test('FM-117 plan sem argumento só preenche, sem diálogo', async ($, on) => {
  const world = sendWorld();
  await boot($, on, world);
  const pane = await openFlow($);
  await pane.press({ key: 'fill-plan' });
  expect(world.fills).toEqual([{ text: '/plan ' }]);
  expectNeverSent(world);
  const { ports, log } = fakePorts(['Enviar']);
  expect(await confirmAndRun(ports, '/plan', NOT_LEAD)).toBe('filled');
  expect(log.asks).toEqual([]);
  expect(log.runs).toEqual([]);
});

test('FM-118 rejeição do command.run vira toast com o motivo', async ($, on) => {
  const world = sendWorld({
    askAnswers: ['Enviar'],
    runReject: true,
  });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/validate' });
  expect(world.commandRuns).toHaveLength(1);
  expect(world.toasts).toHaveLength(1);
  expect(world.toasts[0]).toContain('no implementation for command.run');
  expect(world.fills).toEqual([]);
});

test('FM-118 o motivo da rejeição vai ao toast e sem motivo usa o texto fixo', async () => {
  const withReason = fakePorts(['Enviar'], 'comando desconhecido');
  expect(await confirmAndRun(withReason.ports, '/validate', NOT_LEAD)).toBe(
    'failed',
  );
  expect(withReason.log.toasts).toEqual(['comando desconhecido']);
  expect(withReason.log.fills).toEqual([]);
  const bare = fakePorts(['Enviar'], '');
  expect(await confirmAndRun(bare.ports, '/validate', NOT_LEAD)).toBe('failed');
  expect(bare.log.toasts).toEqual(['o comando não pôde ser enviado']);
});

test('FM-119 o diálogo de envio tem forma fixa e avisa a fila', async ($, on) => {
  const world = sendWorld({ askAnswers: [null, null] });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/validate' });
  await $.turn.start({ text: '', turnId: 'turn-1' });
  await pane.press({ key: '/validate' });
  expect(world.asks).toEqual([
    {
      question: 'Enviar /validate?',
      options: ['Só preencher', 'Enviar'],
      header: 'Comando',
    },
    {
      question: 'Enviar /validate? O lead está rodando: entra na fila.',
      options: ['Só preencher', 'Enviar'],
      header: 'Comando',
    },
  ]);
});

test('FM-120 argumento do /task é mapeado e dispensar não roda', async () => {
  const cases: [string | null, string | null][] = [
    ['Spec pendente', ''],
    ['Cancelar', null],
    ['ajustar filtro', 'ajustar filtro'],
    [null, null],
  ];
  for (const [answer, expected] of cases) {
    const { ports, log } = fakePorts([answer]);
    expect(await askArgs(ports, 'task')).toBe(expected);
    expect(log.asks[0]).toEqual({
      question: 'Argumento do /task? Escreva um ID ou uma descrição em Other.',
      header: 'Argumento',
      options: ['Spec pendente', 'Cancelar'],
    });
    expect(log.runs).toEqual([]);
  }
});

test('FM-121 argumentos de /pr e /spec só existem os documentados', async () => {
  const cases: ['pr' | 'spec', string | null, string | null][] = [
    ['pr', 'review', 'review'],
    ['pr', 'Título do commit', ''],
    ['pr', 'Meu título', 'Meu título'],
    ['spec', 'Todas as aprovadas', ''],
    ['spec', 'E11', 'E11'],
    ['spec', 'Cancelar', null],
    ['spec', null, null],
  ];
  for (const [command, answer, expected] of cases) {
    const { ports } = fakePorts([answer]);
    expect(await askArgs(ports, command)).toBe(expected);
  }
  const pr = fakePorts(['review']);
  await askArgs(pr.ports, 'pr');
  expect(pr.log.asks[0]?.options).toEqual(['Título do commit', 'review']);
  const spec = fakePorts(['E11']);
  await askArgs(spec.ports, 'spec');
  expect(spec.log.asks[0]?.options).toEqual(['Todas as aprovadas', 'Cancelar']);
});

test('FM-122 texto livre com quebra de linha chega em uma linha só', async ($, on) => {
  const world = sendWorld({ askAnswers: ['x\n/commit', 'Enviar'] });
  await boot($, on, world);
  const pane = await openFlow($);
  await pane.press({ key: 'fill-task' });
  expect(world.asks[1]?.question).toBe('Enviar /task x /commit?');
  expect(world.commandRuns).toEqual([{ command: 'task', args: 'x /commit' }]);
  expect(world.fills).toEqual([]);
  const { ports } = fakePorts(['x\n/commit']);
  expect(await askArgs(ports, 'task')).toBe('x /commit');
  expect(await askArgs(fakePorts(['  \n ']).ports, 'task')).toBeNull();
});

test('FM-123 botão /pr pergunta o argumento antes de enviar', async ($, on) => {
  const world = sendWorld({ askAnswers: ['review', 'Enviar'] });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/pr' });
  expect(world.asks.map((ask) => ask.question)).toEqual([
    'Argumento do /pr? Escreva um título ou o número do PR em Other.',
    'Enviar /pr review?',
  ]);
  expect(world.commandRuns).toEqual([{ command: 'pr', args: 'review' }]);
  expect(world.fills).toEqual([]);
});

async function triageFlow(
  $: Engine,
  world: World,
  text = 'ajustar filtro',
): Promise<number> {
  const pane = await openFlow($);
  await pane.input({ key: 'triage-input', text });
  const filled = world.fills.length;
  await pane.press({ key: 'triage-send' });
  return filled;
}

test('FM-124 Triar mostra o effort lido de flowConfig e envia o /task', async ($, on) => {
  const world = sendWorld({
    askAnswers: ['/task', 'M · fx-medio', 'Enviar'],
  });
  await boot($, on, world);
  await triageFlow($, world);
  expect(world.asks.map((ask) => ask.header)).toEqual([
    'Fluxo',
    'Complexidade',
    'Comando',
  ]);
  expect(world.asks[1]?.options).toEqual([
    'S · fx-baixo',
    'M · fx-medio',
    'L · fx-alto',
  ]);
  expect(world.toasts).toContain('complexidade M: effort recomendado fx-medio');
  expect(world.commandRuns).toEqual([
    { command: 'task', args: 'ajustar filtro' },
  ]);
});

test('FM-125 Triar com /debug só preenche', async ($, on) => {
  const world = sendWorld({ askAnswers: ['/debug', 'S · fx-baixo'] });
  await boot($, on, world);
  await triageFlow($, world);
  expect(world.fills.at(-1)).toEqual({ text: '/debug ajustar filtro' });
  expect(world.asks.map((ask) => ask.header)).toEqual([
    'Fluxo',
    'Complexidade',
  ]);
  expect(world.commandRuns).toEqual([]);
  expect(world.submits).toBe(0);
});

test('FM-126 Triar com /plan só preenche', async ($, on) => {
  const world = sendWorld({ askAnswers: ['/plan', 'L · fx-alto'] });
  await boot($, on, world);
  await triageFlow($, world);
  expect(world.fills.at(-1)).toEqual({ text: '/plan ajustar filtro' });
  expect(world.asks.map((ask) => ask.header)).toEqual([
    'Fluxo',
    'Complexidade',
  ]);
  expect(world.commandRuns).toEqual([]);
  expect(world.submits).toBe(0);
});

const DISMISS_STEPS: [string, (string | null)[], string[], string[]][] = [
  ['passo 1', [null], ['Fluxo'], []],
  ['passo 2', ['/task', null], ['Fluxo', 'Complexidade'], []],
  [
    'passo 3',
    ['/task', 'M · fx-medio', null],
    ['Fluxo', 'Complexidade', 'Comando'],
    ['complexidade M: effort recomendado fx-medio'],
  ],
];

for (const [step, answers, headers, toasts] of DISMISS_STEPS) {
  test(`FM-127 dispensar no ${step} da triagem não deixa efeito`, async ($, on) => {
    const world = sendWorld({ askAnswers: answers });
    await boot($, on, world);
    const filled = await triageFlow($, world);
    expect(world.asks.map((ask) => ask.header)).toEqual(headers);
    expect(world.fills).toHaveLength(filled);
    expect(world.commandRuns).toEqual([]);
    expect(world.toasts).toEqual(toasts);
  });
}

test('FM-142 /validate e /commit da aba Git & PR só enviam depois do diálogo', async ($, on) => {
  const world = sendWorld({ askAnswers: [null, null, 'Enviar'] });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/validate' });
  await pane.press({ key: '/commit' });
  expect(world.asks.map((ask) => ask.question)).toEqual([
    'Enviar /validate?',
    'Enviar /commit?',
  ]);
  expect(world.commandRuns).toEqual([]);
  await pane.press({ key: '/commit' });
  expect(world.commandRuns).toEqual([{ command: 'commit', args: '' }]);
  expect(world.fills).toEqual([]);
});

test('FM-143 /review rejeitado vira toast e não preenche', async ($, on) => {
  const world = sendWorld({
    askAnswers: ['Enviar'],
    runReject: true,
  });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/review' });
  expect(world.commandRuns).toEqual([{ command: 'review', args: '' }]);
  expect(world.toasts).toHaveLength(1);
  expect(world.toasts[0]).toContain('no implementation for command.run');
  expect(world.fills).toEqual([]);
});

test('FM-144 botão /task do Fluxo pergunta o argumento antes de enviar', async ($, on) => {
  const world = sendWorld({ askAnswers: ['painel', 'Enviar'] });
  await boot($, on, world);
  const pane = await openFlow($);
  await pane.press({ key: 'fill-task' });
  expect(world.asks.map((ask) => ask.question)).toEqual([
    'Argumento do /task? Escreva um ID ou uma descrição em Other.',
    'Enviar /task painel?',
  ]);
  expect(world.commandRuns).toEqual([{ command: 'task', args: 'painel' }]);
});

const hotkeysOn = async (pane: Pane): Promise<string[]> =>
  (await pane.findAll({ type: 'Button' }))
    .map((button) => button.props.hotkey)
    .filter((hotkey): hotkey is string => typeof hotkey === 'string')
    .sort();

const RESERVED = ['1', '2', '3', '4', '5', '6', 'e'];

test('FM-145 hotkeys da mesma aba são únicos e não reusam os reservados', async ($, on) => {
  await boot($, on, sendWorld());
  const pane = await mountPane($);
  await pane.press({ key: 'tab-gitpr' });
  expect(await hotkeysOn(pane)).toEqual(
    [...RESERVED, 'c', 'p', 'r', 'v'].sort(),
  );
  await pane.press({ key: 'tab-flow' });
  expect(await hotkeysOn(pane)).toEqual(
    [...RESERVED, 'c', 'g', 'l', 'p', 's', 't', 'v'].sort(),
  );
});

test('FM-149 o aviso de fila segue só o turno do lead', async ($, on) => {
  const world = sendWorld({ askAnswers: Array(6).fill(null) });
  await boot($, on, world);
  const pane = await openGitPr($);
  const queued = (): boolean[] =>
    world.asks.map((ask) => ask.question.includes('entra na fila'));
  await pane.press({ key: '/validate' });
  await $.turn.start({ text: '', turnId: 't-9', agentId: 'ag-1' });
  await pane.press({ key: '/validate' });
  await $.turn.start({ text: '', turnId: 't-1' });
  await pane.press({ key: '/validate' });
  await completeTurn($, { agentId: 'ag-1', turnId: 't-9' });
  await pane.press({ key: '/validate' });
  await completeTurn($, { turnId: 't-1' });
  await pane.press({ key: '/validate' });
  await $.turn.start({ text: '', turnId: 't-2' });
  await $.session.end({
    reason: 'clear',
    sessionId: 'test-session',
    resume: { id: 'x' },
  });
  await pane.press({ key: '/validate' });
  expect(queued()).toEqual([false, false, true, true, false, false]);
});

const LIVE_AGENT: AgentInfo = {
  id: 'ag-1',
  type: 'worker',
  description: 'editar o painel',
  status: 'running',
};

const ABORTED_TOAST = 'o turno já terminou';
const ENDED_TOAST = 'agente encerrado: não recebe mensagem';
const CONTROL_KEYS = ['view-ag-1', 'msg-ag-1', 'abort-lead', 'view-lead'];

async function openTab(
  $: Engine,
  tab: 'agents' | 'session',
  patch: PanePatch = {},
): Promise<Pane> {
  const first = await mountPane($);
  await first.press({ key: `tab-${tab}` });
  await first.unmount();
  return mountPaneWith($, patch);
}

async function liveAgent(
  $: Engine,
  clock: Clock,
  world: World,
  listed: AgentInfo[] = [LIVE_AGENT],
): Promise<void> {
  world.listed = listed;
  await spawn($);
  await flush(clock);
}

async function openControls(
  $: Engine,
  clock: Clock,
  world: World,
  patch: PanePatch = {},
): Promise<Pane> {
  await liveAgent($, clock, world);
  return openTab($, 'agents', patch);
}

const statusOf = (status: AgentInfo['status']): AgentInfo[] => [
  { ...LIVE_AGENT, status },
];

const SECRET = 'segredo-da-mensagem-7731';

test('FM-128 a mensagem ao agente não fica em estado, toast nem tela e o log só diz o tipo', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const pane = await openControls($, clock, world);
  await pane.input({ key: 'msg-ag-1', text: SECRET });
  await flush(clock);
  expect(world.sends).toEqual([{ agentId: 'ag-1', text: SECRET }]);
  expect(lastRegistry(world).log.at(-1)).toMatchObject({
    actor: 'você',
    action: 'mensagem enviada',
    outcome: '→ worker',
  });
  expect(world.agentWrites.join('')).not.toContain(SECRET);
  expect(world.toasts).toEqual(['mensagem enviada']);
  expect(JSON.stringify(await pane.drawn({}))).not.toContain(SECRET);
  await pane.unmount();
  const board = await openTab($, 'session');
  const shown = JSON.stringify(await board.drawn({ in: 'session-board' }));
  expect(shown).toContain('mensagem enviada');
  expect(shown).toContain('→ worker');
  expect(shown).not.toContain(SECRET);
});

test('FM-129 agente que terminou depois do desenho não recebe a mensagem', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const pane = await openControls($, clock, world);
  const gone: AgentInfo['status'][] = ['completed', 'failed', 'killed'];
  for (const status of gone) {
    world.listed = statusOf(status);
    await pane.input({ key: 'msg-ag-1', text: 'olá' });
  }
  world.listed = [];
  await pane.input({ key: 'msg-ag-1', text: 'olá' });
  expect(world.sends).toEqual([]);
  expect(world.toasts).toEqual(Array(4).fill(ENDED_TOAST));
  for (const status of ['waiting', 'idle'] as const) {
    world.listed = statusOf(status);
    await pane.input({ key: 'msg-ag-1', text: 'olá' });
  }
  expect(world.sends).toHaveLength(2);
});

test('FM-130 o status velho do registro não autoriza o envio', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const pane = await openControls($, clock, world);
  expect(lastRegistry(world).agents[0].status).toBe('running');
  world.listed = statusOf('completed');
  await pane.input({ key: 'msg-ag-1', text: 'olá' });
  expect(world.sends).toEqual([]);
  expect(world.toasts).toEqual([ENDED_TOAST]);
  world.listed = statusOf('running');
  await pane.input({ key: 'msg-ag-1', text: 'olá' });
  expect(world.sends).toEqual([{ agentId: 'ag-1', text: 'olá' }]);
});

test('FM-131 entrega recusada vira toast com o motivo e não grava a linha de envio', async ($, on) => {
  const world = newWorld({
    sendResult: { isDelivered: false, reason: 'sem fila' },
  });
  const clock = await boot($, on, world);
  const pane = await openControls($, clock, world);
  await pane.input({ key: 'msg-ag-1', text: 'olá' });
  await flush(clock);
  expect(world.sends).toHaveLength(1);
  expect(world.toasts).toEqual(['sem fila']);
  const logged = (): string[] =>
    lastRegistry(world).log.map((line: { action: string }) => line.action);
  expect(logged()).not.toContain('mensagem enviada');
  world.sendResult = { isDelivered: true };
  await pane.input({ key: 'msg-ag-1', text: 'olá' });
  await flush(clock);
  expect(logged()).toContain('mensagem enviada');
});

test('FM-132 mensagem vazia não é enviada', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const pane = await openControls($, clock, world);
  await pane.input({ key: 'msg-ag-1', text: '   ' });
  expect(world.sends).toEqual([]);
  expect(world.toasts).toEqual([]);
  await pane.input({ key: 'msg-ag-1', text: 'olá' });
  expect(world.sends).toEqual([{ agentId: 'ag-1', text: 'olá' }]);
});

async function openLeadControls(
  $: Engine,
  clock: Clock,
  world: World,
  turnId = 'turn-7',
): Promise<Pane> {
  await $.turn.start({ text: '', turnId });
  return openControls($, clock, world);
}

test('FM-133 interromper o lead só aborta com "Interromper" e com o turnId do lead', async ($, on) => {
  const world = newWorld({ askAnswers: ['Cancelar', null, 'Interromper'] });
  const clock = await boot($, on, world);
  const pane = await openLeadControls($, clock, world);
  await pane.press({ key: 'abort-lead' });
  await pane.press({ key: 'abort-lead' });
  expect(world.aborts).toEqual([]);
  expect(world.toasts).toEqual([]);
  await pane.press({ key: 'abort-lead' });
  expect(world.aborts).toEqual(['turn-7']);
  expect(world.asks).toEqual([
    ...Array(3).fill({
      question: 'Interromper o turno do lead?',
      options: ['Cancelar', 'Interromper'],
      header: 'Interromper',
    }),
  ]);
});

test('FM-134 abort rejeitado vira toast e o painel segue respondendo', async ($, on) => {
  const world = newWorld({
    abortReject: true,
    askAnswers: ['Interromper', 'Interromper'],
  });
  const clock = await boot($, on, world);
  const pane = await openLeadControls($, clock, world);
  await pane.press({ key: 'abort-lead' });
  await pane.press({ key: 'abort-lead' });
  expect(world.toasts).toEqual([ABORTED_TOAST, ABORTED_TOAST]);
  expect(world.asks).toHaveLength(2);
});

test('FM-134 turno que mudou durante o diálogo não é abortado', async ($, on) => {
  const world = newWorld({ askAnswers: ['Interromper'] });
  const clock = await boot($, on, world);
  const pane = await openLeadControls($, clock, world);
  world.onAsk = () => $.turn.start({ text: '', turnId: 'turn-8' });
  await pane.press({ key: 'abort-lead' });
  expect(world.asks).toHaveLength(1);
  expect(world.aborts).toEqual([]);
  expect(world.toasts).toEqual([ABORTED_TOAST]);
});

test('FM-135 depois do turn.complete do lead não há turno para abortar', async ($, on) => {
  const world = newWorld({ askAnswers: ['Interromper'] });
  const clock = await boot($, on, world);
  const pane = await openLeadControls($, clock, world);
  await completeTurn($, { turnId: 'turn-7' });
  await pane.press({ key: 'abort-lead' });
  expect(world.asks).toEqual([]);
  expect(world.aborts).toEqual([]);
  expect(world.toasts).toEqual([ABORTED_TOAST]);
});

test('FM-135 turn.start de subagente não troca o turnId do lead', async ($, on) => {
  const world = newWorld({ askAnswers: ['Interromper'] });
  const clock = await boot($, on, world);
  const pane = await openLeadControls($, clock, world);
  await $.turn.start({ text: '', turnId: 'turn-9', agentId: 'ag-1' });
  await pane.press({ key: 'abort-lead' });
  expect(world.aborts).toEqual(['turn-7']);
});

test('FM-135 sessão nova começa sem turno do lead', async ($, on) => {
  const world = newWorld({ askAnswers: ['Interromper'] });
  const clock = await boot($, on, world);
  const pane = await openLeadControls($, clock, world);
  await $.session.start({ cwd: ROOT, surface: null, isInteractive: true });
  await pane.press({ key: 'abort-lead' });
  expect(world.asks).toEqual([]);
  expect(world.aborts).toEqual([]);
  expect(world.toasts).toEqual([ABORTED_TOAST]);
});

test('FM-136 interromper lead só aparece com o lead rodando', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const idle = await openControls($, clock, world);
  expect(await idle.find({ key: 'view-ag-1' })).not.toBeUndefined();
  expect(await idle.find({ key: 'abort-lead' })).toBeUndefined();
  await idle.unmount();
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await flush(clock);
  const running = await mountPane($);
  expect(await running.find({ key: 'abort-lead' })).not.toBeUndefined();
});

test('FM-137 ver pede o agente, deny e rejeição viram toast e voltar pede a vista principal', async ($, on) => {
  const world = newWorld({ viewDeny: 'sem permissão' });
  const clock = await boot($, on, world);
  const pane = await openControls($, clock, world);
  await pane.press({ key: 'view-ag-1' });
  expect(world.toasts).toEqual(['sem permissão']);
  world.viewDeny = null;
  world.viewReject = true;
  await pane.press({ key: 'view-ag-1' });
  expect(world.toasts).toEqual([
    'sem permissão',
    'não foi possível trocar a vista',
  ]);
  world.viewReject = false;
  world.views.length = 0;
  await pane.press({ key: 'view-ag-1' });
  expect(world.views).toEqual([{ agentId: 'ag-1' }]);
  await pane.unmount();
  const viewing = await openTab($, 'agents', { view: { agentId: 'ag-1' } });
  await viewing.press({ key: 'view-lead' });
  expect(world.views).toEqual([{ agentId: 'ag-1' }, {}]);
});

test('FM-138 o indicador de vista mostra o tipo e o retorno só com agente em vista', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  world.listed = [{ ...LIVE_AGENT, type: 'revisor' }];
  await spawn($, { subagentType: 'revisor' });
  await flush(clock);
  const plain = await openTab($, 'agents');
  expect(await plain.find({ text: /em vista:/ })).toBeUndefined();
  expect(await plain.find({ key: 'view-lead' })).toBeUndefined();
  await plain.unmount();
  const viewing = await mountPaneWith($, { view: { agentId: 'ag-1' } });
  expect(
    await viewing.find({
      text: 'em vista: revisor · o próximo Enter vai para este agente',
    }),
  ).not.toBeUndefined();
  expect(await viewing.find({ key: 'view-lead' })).not.toBeUndefined();
  await viewing.unmount();
  const unknown = await mountPaneWith($, { view: { agentId: 'ag-zz' } });
  expect(
    await unknown.find({ text: /em vista: ag-zz · o próximo Enter/ }),
  ).not.toBeUndefined();
});

const presentKeys = async (pane: Pane, keys: string[]): Promise<string[]> => {
  const found: string[] = [];
  for (const key of keys)
    if ((await pane.find({ key })) !== undefined) found.push(key);
  return found;
};

test('FM-139 os controles são os mesmos nas abas Agentes e Sessão', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await liveAgent($, clock, world);
  const patch = { view: { agentId: 'ag-1' } };
  const agents = await openTab($, 'agents', patch);
  const onAgents = await presentKeys(agents, CONTROL_KEYS);
  await agents.unmount();
  const session = await openTab($, 'session', patch);
  const onSession = await presentKeys(session, CONTROL_KEYS);
  expect(onAgents).toEqual(CONTROL_KEYS);
  expect(onSession).toEqual(onAgents);
});

test('FM-140 só agente rodando, aguardando ou ocioso tem ver e mensagem', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  for (let n = 0; n < 5; n += 1) await spawn($);
  await complete($, 'ag-2', 'answer');
  await complete($, 'ag-3', 'error');
  await complete($, 'ag-5', 'aborted');
  await flush(clock);
  const pane = await openTab($, 'agents');
  const keys = [1, 2, 3, 4, 5].flatMap((n) => [`view-ag-${n}`, `msg-ag-${n}`]);
  expect(await presentKeys(pane, keys)).toEqual([
    'view-ag-1',
    'msg-ag-1',
    'view-ag-4',
    'msg-ag-4',
  ]);
});

test('FM-141 o evento message nomeia o tipo, usa "agente" para desconhecido e respeita a poda', () => {
  const known = {
    ...emptyRegistry(),
    agents: [{ ...SURVIVOR, id: 'ag-k', type: 'revisor' }],
  } as never;
  const at = 1000;
  const named = applyEvent(known, { kind: 'message', at, agentId: 'ag-k' });
  expect(named.log.at(-1)).toMatchObject({
    actor: 'você',
    action: 'mensagem enviada',
    outcome: '→ revisor',
    at,
  });
  const unknown = applyEvent(emptyRegistry(), {
    kind: 'message',
    at,
    agentId: 'ag-zz',
  });
  expect(unknown.log).toHaveLength(1);
  expect(must(unknown.log[0]).outcome).toBe('→ agente');
  const burst = applyAll(
    emptyRegistry(),
    Array.from({ length: 35 }, (_, index) => ({
      kind: 'message' as const,
      at: index,
      agentId: 'ag-zz',
    })),
  );
  expect(burst.log).toHaveLength(30);
  expect(must(burst.log[0]).at).toBe(5);
  expect(burst.log.at(-1)?.at).toBe(34);
});

test('FM-150 os hotkeys do controle são únicos nas abas Agentes e Sessão', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await liveAgent($, clock, world);
  const patch = { view: { agentId: 'ag-1' } };
  const expected = [...RESERVED, 'b', 'i'].sort();
  const agents = await openTab($, 'agents', patch);
  expect(await hotkeysOn(agents)).toEqual(expected);
  await agents.unmount();
  const session = await openTab($, 'session', patch);
  expect(await hotkeysOn(session)).toEqual(expected);
});

test('FM-151 comando chamado constructor desenha a aba Fluxo sem hotkey e só preenche', async ($, on) => {
  const config = JSON.stringify({
    commands: { constructor: { model: 'opus', use: 'nome herdado' } },
  });
  const world = flowWorld({ routerConfig: config });
  await boot($, on, world);
  const pane = await openFlow($);
  const button = await pane.find({ key: 'fill-constructor' });
  expect(button).toBeDefined();
  expect(button?.props.hotkey).toBeUndefined();
  await pane.press({ key: 'fill-constructor' });
  expect(world.fills.at(-1)).toEqual({ text: '/constructor ' });
  expectNeverSent(world);
});

const HINT_PREFIX = 'teclas (com o painel em foco): ';

const actionButtons = async (
  pane: Pane,
): Promise<{ key: string; label: string }[]> =>
  (await pane.findAll({ type: 'Button' }))
    .filter(
      (button) =>
        typeof button.props.hotkey === 'string' &&
        !RESERVED.includes(button.props.hotkey),
    )
    .map((button) => ({
      key: String(button.props.hotkey),
      label: String(button.props.label),
    }));

const hintItems = async (pane: Pane): Promise<string[]> => {
  const lines = (await pane.findAll({ type: 'Text' }))
    .map((one) => one.text)
    .filter((text) => text.startsWith(HINT_PREFIX));
  expect(lines).toHaveLength(1);
  return must(lines[0]).slice(HINT_PREFIX.length).split(' · ');
};

async function expectHintMatchesButtons(pane: Pane): Promise<void> {
  const buttons = await actionButtons(pane);
  const items = await hintItems(pane);
  expect(buttons.length).toBeGreaterThan(0);
  expect([...items].sort()).toEqual(
    buttons.map((button) => `${button.key} ${button.label}`).sort(),
  );
}

test('FM-152 cada tela diz a tecla de cada botão de ação, e só as dos botões', async ($, on) => {
  const world = sendWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await liveAgent($, clock, world);
  const gitpr = await openGitPr($);
  await expectHintMatchesButtons(gitpr);
  await gitpr.unmount();
  const flow = await openFlow($);
  await expectHintMatchesButtons(flow);
  await flow.unmount();
  const agents = await openTab($, 'agents', { view: { agentId: 'ag-1' } });
  await expectHintMatchesButtons(agents);
  expect(await hintItems(agents)).toEqual([
    'i interromper lead',
    'b voltar ao lead',
  ]);
});

const DOCK_HINT = 'ctrl+x ← alarga · ctrl+x → estreita (painel em foco)';
const INLINE_HINT = 'ctrl+x ↑ aumenta · ctrl+x ↓ diminui (painel em foco)';
const NOTE_BASE =
  'pedido ao engine; se o tamanho não mudar, vale o que você já definiu: ajuste com';

test('FM-153 o cabeçalho diz as teclas que redimensionam, docado e inline, com ou sem foco', async ($, on) => {
  await boot($, on, newWorld({ sizeStored: 'normal' }));
  const dock = await mountPane($);
  expect(await dock.find({ text: DOCK_HINT })).not.toBeUndefined();
  expect(await dock.find({ text: INLINE_HINT })).toBeUndefined();
  await dock.unmount();
  const inline = await mountPaneWith($, {
    placement: 'inline',
    isFocused: false,
  });
  expect(await inline.find({ text: INLINE_HINT })).not.toBeUndefined();
  expect(await inline.find({ text: DOCK_HINT })).toBeUndefined();
  expect(await inline.find({ text: NOTE_BASE })).toBeUndefined();
  await inline.unmount();
  await runPanel($, 'cheio');
  const fullInline = await mountPaneWith($, { placement: 'inline' });
  expect(
    await fullInline.find({ text: `${NOTE_BASE} ctrl+x ↑` }),
  ).not.toBeUndefined();
});

async function openedAfter(
  world: World,
  act: () => Promise<void>,
): Promise<World['opens']> {
  const before = world.opens.length;
  await act();
  return world.opens.slice(before);
}

test('FM-155 dispensar e falhar devolvem o foco ao painel; enviar e só preencher não', async ($, on) => {
  const world = sendWorld({
    askAnswers: [null, 'Enviar', 'Só preencher', 'Enviar'],
  });
  const clock = await boot($, on, world);
  await runPanel($, 'cheio', 200);
  const closesAfterSize = world.closes.length;
  const pane = await openGitPr($);
  const press = async (key: string): Promise<World['opens']> =>
    openedAfter(world, async () => {
      await pane.press({ key });
      await flush(clock);
    });
  const asked = { focus: true, columns: 90, rows: 500 };
  expect(await press('/validate')).toMatchObject([asked]);
  expect(await press('/validate')).toEqual([]);
  expect(world.commandRuns).toHaveLength(1);
  expect(await press('/validate')).toEqual([]);
  expect(world.fills).toHaveLength(1);
  world.runReject = true;
  expect(await press('/validate')).toMatchObject([asked]);
  expect(world.toasts).toHaveLength(1);
  expect(world.closes).toHaveLength(closesAfterSize);
});

test('FM-155 dispensar o argumento do /task e Cancelar o interromper devolvem o foco; Interromper não', async ($, on) => {
  const world = sendWorld({
    askAnswers: [null, 'Cancelar', 'Interromper'],
  });
  const clock = await boot($, on, world);
  const flow = await openFlow($);
  const press = async (pane: Pane, key: string): Promise<World['opens']> =>
    openedAfter(world, async () => {
      await pane.press({ key });
      await flush(clock);
    });
  expect(await press(flow, 'fill-task')).toMatchObject([{ focus: true }]);
  expect(world.commandRuns).toEqual([]);
  await flow.unmount();
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await flush(clock);
  const board = await openTab($, 'agents');
  expect(await press(board, 'abort-lead')).toMatchObject([{ focus: true }]);
  expect(await press(board, 'abort-lead')).toEqual([]);
  expect(world.aborts).toEqual(['turn-7']);
});

test('FM-155 a triagem guiada devolve o foco ao dispensar e não ao enviar nem ao só preencher', async ($, on) => {
  const world = sendWorld({
    askAnswers: [
      '/task',
      'M · fx-medio',
      'Enviar',
      null,
      '/debug',
      'S · fx-baixo',
    ],
  });
  const clock = await boot($, on, world);
  const triaged = async (): Promise<World['opens']> =>
    openedAfter(world, async () => {
      const pane = await openFlow($);
      await pane.input({ key: 'triage-input', text: 'ajustar filtro' });
      await pane.press({ key: 'triage-send' });
      await flush(clock);
      await pane.unmount();
    });
  expect(await triaged()).toEqual([]);
  expect(world.commandRuns).toHaveLength(1);
  expect(await triaged()).toMatchObject([{ focus: true }]);
  expect(await triaged()).toEqual([]);
  expect(world.fills.at(-1)).toEqual({ text: '/debug ajustar filtro' });
  expect(world.commandRuns).toHaveLength(1);
});

test('FM-155 o comando com argumento devolve o foco ao dispensar e não ao enviar nem ao só preencher', async ($, on) => {
  const world = sendWorld({
    askAnswers: ['review', 'Enviar', 'review', null, 'review', 'Só preencher'],
  });
  const clock = await boot($, on, world);
  const pane = await openGitPr($);
  const pressed = async (): Promise<World['opens']> =>
    openedAfter(world, async () => {
      await pane.press({ key: '/pr' });
      await flush(clock);
    });
  expect(await pressed()).toEqual([]);
  expect(world.commandRuns).toEqual([{ command: 'pr', args: 'review' }]);
  expect(await pressed()).toMatchObject([{ focus: true }]);
  expect(await pressed()).toEqual([]);
  expect(world.fills).toEqual([{ text: '/pr review' }]);
  expect(world.commandRuns).toHaveLength(1);
});

test('FM-171 a opção pré-selecionada do diálogo de envio e do de interromper não envia nem aborta', async ($, on) => {
  const firstOptions = ['Só preencher', 'Cancelar'];
  const world = sendWorld({ askAnswers: [...firstOptions] });
  const clock = await boot($, on, world);
  const gitPr = await openGitPr($);
  await gitPr.press({ key: '/validate' });
  await flush(clock);
  await gitPr.unmount();
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await flush(clock);
  const board = await openTab($, 'agents');
  await board.press({ key: 'abort-lead' });
  await flush(clock);
  expect(must(world.asks[0]).options[0]).toBe(firstOptions[0]);
  expect(must(world.asks[1]).options[0]).toBe(firstOptions[1]);
  expect(world.asks).toHaveLength(2);
  expect(world.commandRuns).toEqual([]);
  expect(world.aborts).toEqual([]);
});

test('FM-169 o foco depois do diálogo não reabre o painel que a pessoa fechou enquanto o comando esperava', async ($, on) => {
  const world = sendWorld({ askAnswers: ['Enviar'], runReject: true });
  const clock = await boot($, on, world);
  const pane = await openGitPr($);
  world.onAsk = async () => {
    world.paneOpen = false;
  };
  const opened = await openedAfter(world, async () => {
    await pane.press({ key: '/validate' });
    await flush(clock);
  });
  expect(world.commandRuns).toHaveLength(1);
  expect(opened).toEqual([]);
  expect(world.paneOpen).toBe(false);
});

const screenIndex = (screen: string, text: string): number =>
  screen.split('\n').findIndex((line) => line.includes(text));

const CONTROL_TITLE = '── Controle';
const AGENTS_TITLE = '── Agentes da sessão';
const SESSION_BOARD_TITLE = 'Sessão · agentes, tempo e consumo';
const EMPTY_CONTROLS = 'nenhum agente ativo para controlar';

type ControlOrder = { control: number; content: number; screen: string };

async function controlOrder(
  $: Engine,
  tab: 'agents' | 'session',
  patch: PanePatch = {},
): Promise<ControlOrder> {
  const pane = await openTab($, tab, patch);
  const screen = await screenOf(pane);
  await pane.unmount();
  const content = screenIndex(
    screen,
    tab === 'agents' ? AGENTS_TITLE : SESSION_BOARD_TITLE,
  );
  return { control: screenIndex(screen, CONTROL_TITLE), content, screen };
}

async function expectControlsOnTop($: Engine, patch: PanePatch = {}) {
  for (const tab of ['agents', 'session'] as const) {
    const order = await controlOrder($, tab, patch);
    expect(order.control).toBeGreaterThanOrEqual(0);
    expect(order.content).toBeGreaterThanOrEqual(0);
    expect(order.control).toBeLessThan(order.content);
  }
}

test('FM-156 sem nada a controlar o Controle fica no fim das duas abas', async ($, on) => {
  await boot($, on, newWorld());
  for (const tab of ['agents', 'session'] as const) {
    const order = await controlOrder($, tab);
    expect(order.control).toBeGreaterThanOrEqual(0);
    expect(order.content).toBeGreaterThanOrEqual(0);
    expect(order.control).toBeGreaterThan(order.content);
    expect(order.screen).toContain(EMPTY_CONTROLS);
  }
});

test('FM-156 só o lead interrompível já leva o Controle ao topo', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await flush(clock);
  await expectControlsOnTop($);
});

test('FM-156 só um agente elegível, sem turno conhecido do lead, já leva o Controle ao topo', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await liveAgent($, clock, world);
  await $.session.start({ cwd: ROOT, surface: null, isInteractive: true });
  await flush(clock);
  const reloaded = await openTab($, 'agents');
  expect(await presentKeys(reloaded, ['abort-lead'])).toEqual([]);
  await reloaded.unmount();
  await expectControlsOnTop($);
});

test('FM-156 só um agente encerrado em vista já leva o Controle ao topo', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await spawn($);
  await complete($, 'ag-1', 'answer');
  await flush(clock);
  const pane = await openTab($, 'agents');
  expect(await presentKeys(pane, ['view-ag-1', 'abort-lead'])).toEqual([]);
  await pane.unmount();
  await expectControlsOnTop($, { view: { agentId: 'ag-1' } });
});

test('FM-157 o rótulo do campo de mensagem não leva dois-pontos', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  const pane = await openControls($, clock, world);
  const input = await pane.find({ key: 'msg-ag-1' });
  expect(input?.props.label).toBe('mensagem');
});

const HIDDEN_CASES = [
  [10, '+2 agentes fora da lista'],
  [9, '+1 agente fora da lista'],
  [8, null],
] as const;

for (const [total, note] of HIDDEN_CASES) {
  test(`FM-158 com ${total} agentes elegíveis a nota é ${note ?? 'ausente'}`, async ($, on) => {
    const world = newWorld();
    const clock = await boot($, on, world);
    world.listed = Array.from({ length: total }, (_, index) => ({
      ...LIVE_AGENT,
      id: `ag-${index + 1}`,
    }));
    for (const _ of world.listed) await spawn($);
    await flush(clock);
    const pane = await openTab($, 'agents');
    const screen = await screenOf(pane);
    if (note === null) expect(screen).not.toContain('fora da lista');
    else expect(screen).toContain(note);
    expect(await pane.find({ key: 'msg-ag-8' })).not.toBeUndefined();
    expect(await pane.find({ key: 'msg-ag-9' })).toBeUndefined();
  });
}

test('FM-159 sem turno conhecido do lead não há botão de interromper, e volta com o próximo turno', async ($, on) => {
  const world = newWorld();
  const clock = await boot($, on, world);
  await $.turn.start({ text: '', turnId: 'turn-7' });
  await liveAgent($, clock, world);
  await $.session.start({ cwd: ROOT, surface: null, isInteractive: true });
  await flush(clock);
  const reloaded = await openTab($, 'agents');
  expect(await screenOf(reloaded)).toContain('lead · rodando');
  expect(await reloaded.find({ key: 'view-ag-1' })).not.toBeUndefined();
  expect(await reloaded.find({ key: 'abort-lead' })).toBeUndefined();
  expect(await hotkeysOn(reloaded)).not.toContain('i');
  await reloaded.unmount();
  await $.turn.start({ text: '', turnId: 'turn-8' });
  const again = await openTab($, 'agents');
  expect(await again.find({ key: 'abort-lead' })).not.toBeUndefined();
});

test('FM-160 o comando cheio avisa que o engine pode manter o tamanho guardado', async ($, on) => {
  await boot($, on, newWorld());
  const viaPanel = await runPanel($, 'cheio');
  expect(viaPanel.text).toContain(
    'Se o tamanho não mudar, vale o que você já definiu: ajuste com ctrl+x ←',
  );
  const toggled = await runCommandLine($, 'painel-tamanho', '', 200);
  expect(toggled.text).toBe('Painel em tamanho normal.');
  const again = await runCommandLine($, 'painel-tamanho', '', 200);
  expect(again.text).toContain('vale o que você já definiu');
});

test('FM-161 plan sai da lista fechada e só preenche', async () => {
  for (const text of ['/plan PRD-1', '/plan', '/debug x'])
    expect(canSend(text)).toBe(false);
  const { ports, log } = fakePorts(['Enviar']);
  expect(await confirmAndRun(ports, '/plan PRD-1', NOT_LEAD)).toBe('filled');
  expect(log.asks).toEqual([]);
  expect(log.runs).toEqual([]);
  expect(log.fills).toEqual(['/plan PRD-1']);
});

test('FM-162 só o /review avisa o custo, antes do aviso de fila', async ($, on) => {
  const world = sendWorld({ askAnswers: [null] });
  await boot($, on, world);
  const pane = await openGitPr($);
  await pane.press({ key: '/review' });
  const cost = ' Roda o gate de revisão com subagentes.';
  expect(world.asks.map((ask) => ask.question)).toEqual([
    `Enviar /review?${cost}`,
  ]);
  const { ports, log } = fakePorts([null, null, null]);
  await confirmAndRun(ports, '/review', { isLeadRunning: true });
  await confirmAndRun(ports, '/pr review', NOT_LEAD);
  await confirmAndRun(ports, '/commit', NOT_LEAD);
  expect(log.asks.map((ask) => ask.question)).toEqual([
    `Enviar /review?${cost} O lead está rodando: entra na fila.`,
    'Enviar /pr review?',
    'Enviar /commit?',
  ]);
});

test('FM-163 modelo chamado constructor ou toString desenha a aba Fluxo com a cor de modelo desconhecido', async ($, on) => {
  const config = JSON.stringify({
    commands: {
      alpha: { model: 'constructor', use: 'herdado' },
      beta: { model: 'toString', use: 'herdado' },
      gamma: { model: 'zeta', use: 'desconhecido' },
    },
  });
  const world = flowWorld({ routerConfig: config });
  await boot($, on, world);
  const pane = await openFlow($);
  const texts = await pane.findAll({ type: 'Text' });
  const colorOf = (label: string) =>
    texts.find((one) => one.text === label)?.props.color;
  const unknown = colorOf('zeta');
  expect(unknown).toBeDefined();
  expect(colorOf('constructor')).toBe(unknown);
  expect(colorOf('toString')).toBe(unknown);
});

test('FM-164 modo lista conta os turnos do ator, não os segmentos guardados', async ($, on) => {
  const clock = await boot($, on, newWorld());
  for (let turn = 1; turn <= 14; turn += 1) {
    await $.turn.start({ text: '', turnId: `t-${turn}` });
    await clock.advance(1000);
    await completeTurn($, { turnId: `t-${turn}` });
    await flush(clock);
  }
  const narrow = await openSession($, { bodyColumns: 39 });
  const list = await blockTexts(narrow, 'session-timeline');
  const quadro = await blockTexts(narrow, 'session-visibility');
  expect(list.some((text) => /\b14 turnos\b/.test(text))).toBe(true);
  expect(quadro.some((text) => /^\s+14 turnos ·/.test(text))).toBe(true);
});

async function leadTurnWithStep($: Engine, turnId: string): Promise<void> {
  await $.turn.start({ text: '', turnId });
  const step = $.turn.step({
    turnId,
    index: 0,
    model: 'claude-opus-5-5',
    effort: 'high',
    messageCount: 1,
  });
  let chunk = await step.next();
  while (!chunk.done) chunk = await step.next();
  await completeTurn($, { turnId });
}

test('FM-167 o quadro quem vê o quê usa o singular com contagem 1', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await leadTurnWithStep($, 't-1');
  await flush(clock);
  const first = await openSession($);
  const single = await blockTexts(first, 'session-visibility');
  await first.unmount();
  expect(
    single.some((text) => /^\s+1 turno · 1 passo · 0 ferr\.$/.test(text)),
  ).toBe(true);
  await leadTurnWithStep($, 't-2');
  await flush(clock);
  const plural = await blockTexts(await openSession($), 'session-visibility');
  expect(
    plural.some((text) => /^\s+2 turnos · 2 passos · 0 ferr\.$/.test(text)),
  ).toBe(true);
});

const BLOCK_AT_96 = 47;
const BLOCK_AT_98 = 48;

test('FM-170 com 96 colunas a linha do quadro cabe no bloco e termina na unidade dos tokens', async ($, on) => {
  const clock = await boot($, on, newWorld());
  await $.turn.start({ text: '', turnId: 't-1' });
  await clock.advance(5000);
  await completeTurn($, { turnId: 't-1', tokens: 120_000 });
  await flush(clock);
  const split = await openSession($, { bodyColumns: 96 });
  const rows = await blockTexts(split, 'session-visibility');
  const head = must(rows.find((text) => text.startsWith('lead')));
  expect(head.length).toBeLessThanOrEqual(BLOCK_AT_96);
  expect(head).toMatch(/in 120k · out 120k$/);
  await split.unmount();
  const docked = await mountPaneWith($, { bodyColumns: 98 });
  const wide = await blockTexts(docked, 'session-visibility');
  const wideHead = must(wide.find((text) => text.startsWith('lead')));
  expect(wideHead.length).toBeLessThanOrEqual(BLOCK_AT_98);
  expect(wideHead).toMatch(/^lead\s+█{12} in 120k · out 120k$/);
});

test('FM-170 a linha de contagens também cabe no bloco de 47 colunas', () => {
  const row = {
    actor: 'lead',
    label: 'lead',
    turns: 1,
    steps: 45,
    tools: 120,
    tokensIn: 0,
    tokensOut: 0,
    total: 0,
    ratio: 0,
  };
  const counts = visibilityCounts(row, BLOCK_AT_96);
  expect(counts.length).toBeLessThanOrEqual(BLOCK_AT_96);
  expect(counts.trimStart()).toBe('1 turno · 45 passos · 120 ferr.');
  expect(visibilityCounts(row, BLOCK_AT_98)).toBe(
    `${' '.repeat(17)}1 turno · 45 passos · 120 ferr.`,
  );
});
