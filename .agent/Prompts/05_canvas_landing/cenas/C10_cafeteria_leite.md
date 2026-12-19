# C10. O leite encontra o café

> **Setor:** cafeteria e torrefação
> **Em uma frase:** vista de cima, uma xícara cheia; o visitante despeja o leite e o desenho se forma no líquido, do jeito da mão dele.

| Matéria | Gesto | Câmera | Técnica |
|---|---|---|---|
| dois líquidos que se misturam | **despejar e puxar** | de cima, colada na xícara | fluido em grade 2D com corante |

## Por que funciona

É o gesto mais fotografado do ramo e quase ninguém já fez. Cada visitante sai com um desenho que é dele, e nenhum site de cafeteria dá isso.

## O que se vê

Só a xícara, enorme, cortada pela borda da tela. A superfície marrom tem uma película clara que gira devagar. O título contorna a borda da louça. Não há mesa de madeira, nem grãos espalhados, nem fumacinha.

## Roteiro

1. **Tensão:** o café está pronto e parado; a leiteira espera no canto.
2. **Gesto:** o visitante segura e arrasta. O leite entra por baixo, abre um disco, empurra o anterior.
3. **Virada:** um traço rápido pelo meio puxa tudo, e os discos viram folha.
4. **Prova:** o desenho fica guardado, com o nome do grão que combina com a quantidade de leite usada. O CTA reserva esse café.

## Física

```
grade        : 192 x 192 (celular 112), velocidade + corante, passo fixo de 1/60 s
passo        : soma forças → advecção semi-lagrangiana → projeção (20 iterações de Jacobi)
despejo      : a fonte S entra na equação de pressão (∇²p = ∇·u* - S) e é compensada por um sumidouro
               uniforme -S / área_da_xícara (o leite afundando sob a crema). Sem compensação, numa
               xícara fechada a pressão não converge. É a fonte que empurra e abre o disco
traço        : força na direção do gesto, raio pequeno
louça        : máscara circular, velocidade zero na parede
nitidez      : corante advectado com correção (MacCormack), senão borra em 3 s
contorno     : smoothstep no corante → leite tem borda, não degradê
repouso      : viscosidade sobe quando o gesto termina; o desenho congela em vez de se desfazer
```

## Controles

`pour` (posição e vazão) · `roast` (clara a escura). No teclado: três desenhos prontos ("Coração", "Folha", "Camadas"), que reproduzem um gesto gravado em coordenadas, não um vídeo.

## Na página

**Três escalas:** o grão · a xícara · o balcão. **Fechamento:** "Quantos cafés por dia na sua casa?" (1 a 10) enche uma bandeja vista de cima, cada xícara com um desenho.

## Construção

WebGL2 com texturas `RGBA16F`; confira `EXT_color_buffer_float` e tenha um plano com 8 bits. É a cena que mais usa a placa de vídeo: governador obrigatório e resolução da grade adaptável. **Estático:** a folha pronta, vetorizada em dois tons. **Celular:** a xícara é vista inteira e menor; despejar é tocar (não arrastar), e o traço que puxa o desenho usa a alça de 44 px. O resto rola a página.

## Não faça

Fumaça de partículas. Espirais coloridas psicodélicas. Simular espuma em 3D. Apagar o desenho do visitante para tocar a animação automática.

## Teste próprio

Divergência média próxima de zero longe da fonte. Nenhum corante fora da louça. Cinco segundos depois do gesto, o contorno se move menos de 1 px.

## Ficha de partida

Promessa: "Faça o seu antes de provar" · CTA: "Reservar meu café" · Tensão: café de casa nunca sai igual · Histórias: coração, folha, camadas · Contador: cafés por dia

## A mesma física em outros setores

| Setor | Líquidos | O gesto |
|---|---|---|
| Loja de tintas | base e pigmento | acertar o tom mexendo |
| Cosméticos | óleo e água | emulsão que firma |
| Cerâmica e marmorização | esmaltes | puxar o veio da peça |
