# Lili na TV com controle pelo celular

## Como o projeto começou

[Seguro] A Lili nasceu como um protótipo local de uma coelha professora. A ideia inicial era testar uma troca simples com a criança. Ela mostrava uma cor, uma forma ou um pequeno grupo de objetos, o adulto confirmava o que apareceu e a Lili respondia com uma fala curta. A primeira versão usava os modos **Mostra pra mim** e **Conta comigo**, com a opção de experimentar cartões diante da câmera no Mac.

[Seguro] Esse formato evoluiu para as **Missões da Lili**, brincadeiras curtas em português brasileiro com a personagem em 2D na TV e o adulto no controle do ritmo pelo celular. Hoje a criança pode procurar cores em **O arco-íris que perdeu as cores**, imitar gestos em **A festa das estátuas** e contar objetos reais em **O piquenique dos três**. As três missões funcionam por botões, sem câmera ou microfone, com músicas e pistas repetíveis.

## Possibilidades do projeto

| Formato | Como poderia funcionar |
|---|---|
| **Temporadas de missões** | [Suposição] Coleções de brincadeiras curtas que a família possa repetir com objetos e respostas diferentes. |
| **Lili em Movimento** | [Suposição] Jogo cooperativo de palmas, estátuas, imitação e ritmos, com opções para brincar em pé ou sentado. |
| **A Mala da Lili** | [Suposição] Cartões e roteiros para famílias e educadores conduzirem as atividades fora da tela. |
| **Histórias para Brincar** | [Suposição] Aventuras em áudio que convidam a desenhar, imitar sons ou inventar o que acontece em seguida. Temas como gratidão podem formar uma coleção própria. |
| **Aventura por fases** | [Suposição] Jogo para crianças maiores, com personagens e caminhos que mudam conforme elas fazem escolhas e resolvem desafios. |

[Suposição] Uma temporada avulsa é uma forma de testar uma oferta paga. Uma assinatura faria sentido após observar que as famílias voltam por conta própria e que o projeto consegue produzir novos episódios com regularidade. [Análise de formatos e viabilidade](Analise-comercial-Lili.md)

## Próximos escopos propostos

1. **[Provável] Facilidade de uso em casa.** Testar o QR Code, o som, as letras e a reconexão em TVs e celulares reais. Observar se o adulto consegue abrir a missão e brincar junto sem se ocupar demais com o controle.
2. **[Suposição] Quarta missão · A trilha das formas.** Procurar círculos, quadrados e triângulos pela sala e montar um caminho com objetos ou cartões.
3. **[Suposição] Quinta missão · A orquestra da sala.** Imitar uma sequência curta de palmas e depois deixar a criança inventar um ritmo para o adulto acompanhar.
4. **[Suposição] Primeira temporada e teste com famílias.** Experimentar as cinco missões, observar quais são pedidas de novo e testar um kit de atividades para continuar fora da tela.
5. **[Suposição] Protótipo de aventura para crianças maiores.** Experimentar uma fase com dois caminhos possíveis, um personagem para ajudar e um desafio que muda com a escolha. Usar esse piloto para decidir se vale expandir para várias fases.

## Como abrir na TV

[Seguro] O endereço do Mac começa por 127.0.0.1 e só abre no próprio Mac. Na TV, use o endereço da rede que termina em seis dígitos.

1. [Seguro] Coloque o Mac, a TV e o celular no mesmo Wi-Fi particular. Abra `Abrir Lili na TV.command` no Mac e deixe o Terminal aberto e o Mac acordado. Se a sala estiver rodando, consulte [o endereço atual da TV no Mac](http://127.0.0.1:8734/#tv).
2. [Seguro] Digite o endereço completo na barra do navegador da TV, incluindo http e a porta 8734. Se aparecer **Código da sala**, digite os seis dígitos finais. Ao reiniciar o servidor, consulte o novo código. Só uma tela por sala pode comandar a brincadeira.
3. [Seguro] Aperte **OK · Conectar celular** na TV para liberar o som e mostrar o QR Code. Leia com a câmera do celular e abra o link no navegador. O código é de uso único e se renova em três minutos. Depois do pareamento, use o celular para controlar a Lili. No modo TV a câmera fica desativada.
4. [Seguro] No celular, escolha uma atividade em **Missões da Lili**. Se faltar som, confira o volume da TV e o ajuste **Volume** no controle da Lili. Para reconectar outro aparelho, use OK na TV e **Trocar celular**. [Provável] Para o primeiro ensaio, teste sozinho antes de chamar as crianças.
5. [Seguro] **Encerrar** termina a brincadeira e mantém o pareamento. **Desconectar celular** desfaz o vínculo. Para desligar o servidor, use `Fechar Lili.command` ou Control+C no Terminal da sala. A sala fecha após duas horas sem comandos.

## Dicas para aproveitar melhor

- **[Provável] Brinque junto na primeira volta.** Faça o gesto com a Lili e deixe a criança observar. Na volta seguinte, dê espaço para ela cantar ou imitar no ritmo dela. Use **Mais tempo**, **Cantar de novo** ou **Pausar** conforme a missão.
- **[Provável] Comece com uma pista de cada vez.** No arco-íris, deixe a criança escolher o que mostrar. No piquenique, ponham três objetos distintos ao alcance e apontem para um de cada vez no ritmo do número da TV. Na festa, imitem o giro só com as mãos se preferirem brincar no lugar.
- **[Provável] Deixe o celular com o adulto.** Na primeira rodada, use os botões da missão e mantenha o olhar na criança. Termine quando ela quiser parar e aproveite o convite final para desenhar, contar ou mostrar uma pose longe da tela.
- **[Seguro] Se mudou de Wi-Fi ou o IP do Mac mudou**, feche a sala com `Fechar Lili.command`, abra de novo e consulte o endereço atual. Abra esse endereço na TV e leia o novo QR. Mac, TV e celular precisam estar na mesma rede local. Use uma rede de confiança.
- **[Seguro] Se o navegador da TV for incompatível**, abra a Lili no Mac e ligue a TV por HDMI. Feche o aviso de endereço e use **Conectar celular** na janela da Lili para manter o controle pelo telefone.

## Missões da Lili na TV

[Seguro] A sala abre com a Lili em 2D. O refrão alterna entre a pose de procurar e a pose de braços abertos. Para comparar com o modelo anterior, acrescente `?visual=3d` ao endereço da tela.

1. [Seguro] No controle do celular, toque em **O arco-íris que perdeu as cores**. A Lili pede que a criança procure um objeto azul, um amarelo e um vermelho, uma cor por vez.
2. [Seguro] Toque em **Achamos** para devolver a cor ao arco-íris. A Lili canta três voltas do refrão e mostra dois gestos para imitar. Use **Cantar de novo** ao fim da faixa ou **Continuar missão** para passar à próxima pista. **Mais tempo** repete a pista e **Pular cor** avança sem cantar nem marcar a cor como encontrada. A missão usa botões, sem câmera ou microfone, e segue o limite de cinco minutos ativos da sala.
3. [Seguro] Depois das três pistas, toque em **Dançar com a Lili** para ouvir **Dois passinhos** com o arco-íris na tela. Ao fim da música, a Lili convida a família a desenhar fora da TV. **Finalizar missão** permite ir direto a esse convite. **Pausar** congela a contagem e a música até o adulto tocar em **Continuar**.

[Seguro] Para repetir o ensaio automatizado usando a sala na porta 8732 e as dependências de teste descritas abaixo, execute `node testes/arco-iris.cjs`.

## A festa das estátuas

[Seguro] No celular, abra **Missões da Lili → A festa das estátuas**. A canção passa três vezes pelos mesmos gestos. A Lili bate palmas, levanta as mãos, faz meia-volta e retorna de frente. A criança pode imitar o giro com as mãos. Quando a música silencia, a Lili congela e só pisca os olhos. **Pausar** guarda o ponto da faixa e **Dançar de novo** reinicia a missão.

## O piquenique dos três

[Seguro] No celular, escolha **O piquenique dos três**. Confirme **Achamos um objeto** uma vez para cada objeto que a criança trouxer. Ponham os três lado a lado e toque em **Cantar e contar**. A toalha na TV destaca um número por vez em três voltas da contagem. No fim, **Contar de novo** repete a música com os mesmos objetos.

## A Lili em 3D e o ritmo da voz

[Seguro] A personagem em `lili3d.js` usa Three.js, articulações, pelagem desenhada em 3D e luzes sobre um fundo estático gerado para o projeto. A tela mantém a ilustração original como alternativa quando o aparelho não oferece WebGL.

[Seguro] Ao selecionar `?visual=3d`, a TV pode reproduzir os filmes locais em HD a 24 quadros por segundo para não precisar calcular cada fio de pelo durante a dança. No Mac, a coreografia usa o relógio do áudio e o modelo ao vivo. A versão 2D dança com o MP3 e a ilustração na tela. A preferência de redução de movimento desativa o filme e a dança ampla.

- [Seguro] [Dança da estátua](dancas/estatua.mp4) tem três pausas. É uma composição curta da Lili.
- [Seguro] [Dois passinhos](dancas/passinhos.mp4) alterna passos laterais.
- [Seguro] [Valsa da nuvem](dancas/balanco.mp4) tem balanço em três tempos.

[Seguro] Com a música parada, use **Ritmo da fala** no celular ou na área do adulto do Mac. O padrão é [Calmo](output/audio/Lili-calmo.mp3). Há também [Bem devagar](output/audio/Lili-lento.mp3) e Natural. A escolha toca uma amostra e fica no navegador da tela, quando o armazenamento está disponível. A voz usa pf_dora em pt-BR. O FFmpeg reduz o andamento preservando o tom. Instale FFmpeg para os três ritmos neurais. As instruções musicais são gravadas em ritmo fixo.

## Clipes escolhidos pelo adulto

[Seguro] Em **Vídeos do YouTube**, selecione o clipe no celular. A Lili pausa. Na TV, confirme com OK ou selecione Cancelar. O link externo pode abrir outra aba ou o app do YouTube. Há possibilidade de anúncios e recomendações. O limite de cinco minutos da Lili não se aplica ao YouTube. Para voltar, feche o vídeo, retorne à aba da Lili e toque em Continuar se a atividade estiver pausada. Se o aparelho fechar a aba, faça o pareamento de novo.

[Seguro] O catálogo inclui [Estátua, da Xuxa](https://www.youtube.com/watch?v=b1dYkXjj-1o), [O Jacaré Foi Passear lá na Lagoa, com Manuela Mellos](https://www.youtube.com/watch?v=QMYf73veDdI), [Sopa, do Palavra Cantada](https://www.youtube.com/watch?v=LwX6FNc0NZE), [O Sabão, do 3 Palavrinhas](https://www.youtube.com/watch?v=r87JrGEC45s) e [Dança do Canguru, da Aline Barros](https://www.youtube.com/watch?v=QlPTga-qpCU). Os clipes ficam no YouTube, sem sincronização com a Lili. Os testes interceptaram a navegação externa antes da reprodução.

[Seguro] Para conferir os novos recursos na sala de ensaio, execute `LILI_3D=1 node testes/tv.cjs` com WebGL e os modelos locais. Para renderizar novamente os filmes com o Chrome instalado, Playwright, FFmpeg e a sala de teste na porta 8732, use `node musicas/renderizar.cjs`. Para refazer apenas uma faixa, acrescente `estatua`, `balanco` ou `passinhos`. O processo grava os arquivos em `dancas`. Não é necessário renderizar para usar o kit.

## Uma pista pela fala do adulto

[Seguro] A Lili só recebe uma pista após sua confirmação. Ela interpreta palavras da frase e não vê objetos. A opção de voz funciona em rodadas curtas, sem escuta contínua.

- [Seguro] Em **Dar uma pista por voz**, toque no campo e use o [microfone do teclado do Android](https://support.google.com/gboard/answer/2781851?hl=pt-BR). Fale “Olha que bola azul bonita!”, encerre o ditado e confira a sugestão. Toque em **Confirmar • bola azul** para a Lili perguntar o que mais tem essa cor. O ditado é processado pelo serviço do teclado e pode depender da internet. Também é possível digitar e corrigir.
- [Seguro] Para usar o Whisper do Mac, abra **Gravar ou escolher áudio curto**. O navegador pode oferecer o gravador ou um seletor de arquivo. Escolha uma fala curta do adulto, como “Você trouxe dois bloquinhos”. A sala recebe o arquivo inteiro, de até 2 MB, e processa até 8 segundos. A Lili não salva o áudio em disco. O gravador do Android pode manter sua própria cópia.
- [Seguro] O controle identifica bola, maçã, cachorro, círculo, quadrado, triângulo, vermelho, azul, amarelo e quantidades de um a três. “Olha isso!” não informa o objeto. A transcrição e as regras podem errar. Confira a sugestão e use **Limpar** se necessário. A prévia expira após um minuto. Só a ação confirmada vai para a tela.
- [Seguro] O endereço HTTP da rede local [não permite ao navegador abrir diretamente o microfone](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia). **Segurar para falar** depende de conexão segura, suporte a MediaRecorder e transcrição instalada. O modo HTTPS opcional está desativado por padrão.

[Seguro] A sala padrão usa HTTP e WebSocket sem criptografia. Escolha uma rede de confiança. Não compartilhe o endereço ou o código. Evite registrar vozes de crianças, nomes e dados pessoais. Se preferir, use os botões. A chave temporária fica na sessão da aba. A sala não grava histórico e não envia o áudio para uma API externa.

[Seguro] Se o celular perder o sinal, o controle tenta reconectar. Após 45 segundos sem o telefone a tela pausa e desfaz o vínculo. Se o link não abrir, confira se a rede permite comunicação entre os aparelhos e se o firewall do Mac permite a entrada do Node. Ao mudar de rede, feche e reabra a sala. Se a TV tiver um navegador incompatível, abra a Lili no Mac, feche a janela de endereço e use **Conectar celular**. Nesse modo a câmera opcional só pode ser ativada no Mac.

## Preparação e testes

[Seguro] O kit usa Node.js e inclui os módulos da sala e os MP3. Os modelos de voz e transcrição estão instalados neste Mac, fora do ZIP. Em outro Mac compatível, execute `Preparar voz neural.command` com Python 3.12 e `Preparar escuta.command` com CMake, ferramentas de linha de comando da Apple e FFmpeg. A preparação baixa e verifica os pesos do [Whisper.cpp](https://github.com/ggml-org/whisper.cpp) e do Kokoro. Reinicie a sala depois da instalação.

[Seguro] A opção HTTPS para o controle requer um nome de rede que resolva para o IP do Mac e um certificado válido para esse nome, confiável no telefone. Configure as variáveis de ambiente `LILI_TLS_HOST` com o nome sem porta, `LILI_TLS_CERT` com o caminho da cadeia de certificados e `LILI_TLS_KEY` com o caminho da chave privada, fora da pasta do kit. Execute `node sala.cjs`. O QR usa HTTPS na porta seguinte, normalmente 8735. A TV segue por HTTP na rede local. Não ignore alertas de certificado.

[Seguro] O ensaio usou duas janelas de Chrome no Mac, leitura dos pixels do QR Code, rede local, áudio sintético M4A, voz neural e reprodução musical. A captura por pressão foi testada separadamente com HTTPS e um microfone simulado. A compatibilidade com a TV e o POCO físicos ainda precisa de validação.

[Seguro] Com as dependências de teste abaixo e a sala de ensaio na porta 8732, execute `node testes/tv.cjs` e `node testes/escuta.cjs`. Para incluir transcrição no primeiro teste, use `LILI_TEST_AUDIO` com o caminho de um arquivo sintético dizendo “Você trouxe dois bloquinhos”. Para o segundo teste com captura simulada, use uma sala de ensaio HTTPS na porta base 8740, `LILI_TEST_CERT` com o certificado de ensaio e `LILI_TEST_WAV` com a mesma frase em WAV. O navegador isolado do teste reconhece a chave pública desse certificado somente durante a execução.


## Versão independente e análise inicial
### Lili, a coelha professora

[Seguro] Este é um protótipo local para avaliar a reação da personagem com um adulto presente. [Seguro] O nome Lili, a arte vetorial, a confirmação manual e o limite de cinco minutos são decisões desta experiência. [Seguro] O original da proposta foi preservado.

**[Provável] A decisão mais valiosa agora é descobrir se a criança quer trazer outra coisa para mostrar à coelha quando a primeira resposta faz sentido.** [Seguro] Os testes técnicos deste projeto não mediram isso.

## Como brincar

1. [Seguro] Abra [Lili-prototipo.html](Lili-prototipo.html) no Chrome do notebook. O arquivo contém o código, os desenhos e as fontes. Para usar a TV, duplique a tela por HDMI, confira a saída de som e use o botão de tela cheia.
2. [Seguro] Use **Área do adulto → Testar voz**. A fala exige uma voz local pt-BR. Se ela faltar, leia o balão. O triângulo no balão repete a fala. O botão de som no topo silencia a Lili.
3. [Seguro] Para começar sem câmera, escolha **Mostra pra mim → Maçã**. A Lili responde “M de maçã!”. Em **Conta comigo**, escolha uma quantidade para ver os pontos em sequência. O adulto aciona cada resposta.
4. [Seguro] Para experimentar a câmera, use os [cartões em cores](output/pdf/Cartoes-Lili.pdf). Ative a câmera com o adulto e aceite a permissão do navegador. Ao ativar na tela inicial, o programa entra em **Mostra pra mim**. Use apenas o cartão no primeiro ensaio.
5. [Seguro] Preencha a área tracejada com o fundo branco. Mantenha a figura inteira, frontal, alinhada e parada. Toque em **Olhar agora**. Confirme a sugestão ou use **Eu respondo**. Em **Conta comigo**, repita com os cartões de uma, duas e três peças. O último cartão, vazio, serve para testar a recusa.
6. [Seguro] **Pausar** encerra o vídeo e preserva a rodada. Retomar exige ligar a câmera novamente se quiser usá-la. **Encerrar** mostra um resumo das modalidades abertas. É possível parar a qualquer momento.

[Seguro] Se o navegador bloquear a câmera ao abrir o arquivo, verifique a permissão do Chrome no macOS. Como alternativa, na pasta deste projeto, rode `python3 -m http.server 8017 --bind 127.0.0.1` e abra [a cópia local](http://127.0.0.1:8017/Lili-prototipo.html). Encerre o servidor com Control+C. [Seguro] A [documentação de getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) descreve os contextos seguros e a exigência de permissão.

## Crítica do produto

| Ponto | O que muda na prática |
|---|---|
| Erro pedagógico no exemplo | [Seguro] O exemplo associa maçã a A. Maçã começa com M. [Provável] Um roteiro curto com uma palavra, uma letra e uma fala revisadas por vez facilita a conferência de cada par. |
| Atenção dividida | [Suposição] Na TV, a criança pode olhar só para a própria imagem. Compare uma rodada com câmera e uma sem. Observe se ela volta ao objeto quando a Lili faz uma pergunta. |
| O adulto também precisa brincar | [Provável] Usar o mouse do outro lado da sala pode quebrar o ritmo. Teste o notebook ao alcance do adulto. Se isso atrapalhar, experimente setas e Enter em um controle sem fio antes de construir um segundo aplicativo. |
| Uma figura vermelha pode representar muitas coisas | [Seguro] O protótipo consegue sugerir cor e geometria, sem inferir que um círculo é uma maçã. [Provável] Perguntar “O que você desenhou?” e dar tempo para o adulto conversar preserva a autoria da criança. |
| Contar com sentido | [Seguro] A tela atual representa a quantidade com pontos ilustrados. [Provável] O próximo ganho seria numerar cada figura confirmada na própria imagem e sincronizar cada número com a voz. Exige validar posição e ordem, inclusive com a imagem espelhada. |
| Nove brincadeiras logo no início | [Provável] Vale manter as duas atuais até descobrir se a dificuldade está no enquadramento, no tempo de resposta ou no conteúdo. Depois, “Caça às cores” reutiliza a visão existente e convida a explorar a sala. |
| Interesse e aprendizagem | [Seguro] Um [estudo de Roseberry, Hirsh-Pasek e Golinkoff](https://pubmed.ncbi.nlm.nih.gov/24112079/) investigou 36 crianças de 24 a 30 meses em interações humanas e vídeos, com uma tarefa de aprender verbos. [Seguro] Esse estudo não comprova eficácia desta personagem. [Provável] Para testar transferência, em outro momento, longe da tela, peça que a criança encontre outra coisa da mesma cor sem mostrar o cartão. |

## Público, privacidade e limites

[Suposição] Faixa inicial proposta para avaliação com educador e família, após o ensaio técnico apenas com adultos, de 3 a 5 anos. [Seguro] O documento cita atividades de berçário e deixa a faixa em aberto. [Seguro] O [guia federal sobre telas, p. 76](https://www.gov.br/secom/pt-br/assuntos/uso-de-telas-por-criancas-e-adolescentes/guia/guia-de-telas_sobre-usos-de-dispositivos-digitais_versaoweb.pdf/%40%40download/file#page=76) orienta evitar telas para bebês até 2 anos, com ressalva para videochamadas familiares, e limitar o uso entre 2 e 5 anos a até uma hora por dia, com acompanhamento. [Seguro] A Lili não é uma videochamada familiar. [Seguro] Cinco minutos são um teto do protótipo, sem indicação clínica de duração.

[Seguro] A câmera começa desligada. A prévia é contínua enquanto estiver ligada. Só o comando de olhar lê pixels do centro. A parte de fora do tracejado ainda aparece na TV. A interface da área do adulto é acessível por toque, sem autenticação. [Provável] Enquadrar só a mesa ou o papel reduz exposição e melhora a leitura. Evite gravar ou espelhar em ambientes públicos.

[Seguro] O HTML avulso não pede microfone, não cria contas e não armazena fotos, nomes ou histórico em disco. O estado vive na página. Há bloqueio de conexões de dados pela política de conteúdo, fontes incorporadas e seleção exclusiva de sintetizador marcado como local pelo navegador. [Seguro] Isso não controla o sistema operacional, extensões, gravação externa ou permissões lembradas pelo navegador.

[Seguro] O art. 14 da [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm), o [Enunciado 1 da ANPD](https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html) e o [ECA Digital, em especial art. 7º](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm) são referências para melhor interesse e proteção por padrão. [Provável] Antes de distribuir, faça revisão jurídica da finalidade, da base legal, dos controles parentais, da transparência e de eventuais terceiros, além de revisão pedagógica das falas. [Seguro] Não houve avaliação de conformidade.

## Stack e sequência de investimento

| Camada | Escolha e motivo |
|---|---|
| Agora, execução | [Seguro] HTML, CSS, SVG e JavaScript puro, sem instalação, backend ou modelo baixado. A coelha 2D tem movimentos de aceno, indicação, celebração, contagem e descanso. [Provável] O navegador no notebook reduz a quantidade de plataformas para validar. |
| Agora, câmera | [Seguro] A API [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) fornece o vídeo. [Canvas](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData) lê três recortes de 160 × 160 em intervalos programados de 155 ms. A pausa, o fim, a troca de aba com ocultação e o desligamento chamam [stop](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/stop) nas trilhas do app. |
| Agora, decisão | [Seguro] O algoritmo compara canais de cor, agrupa pixels vizinhos, mede proporção e preenchimento e compara larguras em três alturas. Exige fundo claro e três resultados iguais. Em contagem exige de uma a três regiões com forma reconhecida. Não há probabilidade calibrada. Três erros iguais também passam, por isso o adulto confirma. |
| Agora, voz | [Seguro] Web Speech com filtro [localService](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService) e pt-BR. [Provável] Se a qualidade ou o tempo variar demais entre dispositivos, use clipes de voz gravados e licenciados com legenda e marcação de tempo para cada palavra. |
| Se o enquadramento falhar | [Provável] Priorize suporte de câmera e iluminação. Compare o algoritmo atual com [OpenCV.js, contornos e aproximação poligonal](https://docs.opencv.org/4.x/dc/dcf/tutorial_js_contour_features.html), usando o mesmo conjunto de cartões inclinados. Para processamento mais pesado, transfira a análise a um [Web Worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) e descarte quadros atrasados. |
| Se o jogo passar a pedir objetos reais | [Seguro] O [detector MediaPipe para web](https://ai.google.dev/edge/mediapipe/solutions/vision/object_detector/web_js) exemplifica um repertório de 80 classes COCO e chamadas síncronas. [Provável] Avalie um modelo local empacotado com o aplicativo, limitado a poucas classes. Meça separadamente brinquedos, fotos e desenhos. O desempenho em fotos não permite prometer identificação de desenho livre. |
| Se o piloto justificar produto | [Provável] Migrar para TypeScript com Vite, separar a lógica de sessão da câmera e versionar o catálogo de falas com revisão. Conservar SVG enquanto os gestos forem legíveis. Adiar avatar 3D, reconhecimento de fala, modelo generativo, servidor e aplicativos de TV até haver uma necessidade demonstrada. |

## Experimento de sala

**[Provável] Primeiro valide a montagem com adultos.** [Provável] Use os seis cartões em luz difusa e em contraluz, três vezes cada, para 36 tentativas. Use Mostra pra mim nos três primeiros, Conta comigo nos dois grupos e qualquer modalidade no vazio. Marque em papel, sem imagens ou nomes, a primeira sugestão, se houve recusa, correção, tempo aproximado até a resposta e dificuldade de enquadramento. Repita à distância real do sofá. [Provável] Se o cartão ficar pequeno, leve-o à câmera ou use um suporte sobre a mesa.

| Métrica | Como interpretar |
|---|---|
| Sugestões erradas / sugestões emitidas | [Provável] Relate o total e separe cor, forma e contagem. Se não houver sugestão, marque o índice como indefinido. |
| Recusas em cartões válidos / tentativas válidas | [Provável] Mostra quanto trabalho sobra para o adulto. Recusar todos os cartões evitaria palpites errados e tornaria o recurso inútil. |
| Sugestões em cartão vazio | [Provável] Investigue cada ocorrência antes de aumentar o repertório. |
| Tempo até a fala | [Provável] Separe espera do algoritmo, tempo de confirmação e início do áudio. A duração programada das amostras não mede a demora percebida. |

**[Suposição] Depois da revisão, em família**, experimente primeiro a condução manual e depois os cartões, alternando a ordem numa segunda ocasião. Observe se a criança traz outro objeto espontaneamente, aponta ou conversa com o adulto e se o adulto precisa interromper a conversa para operar. Pare ao primeiro sinal de desinteresse. [Provável] Se a interação manual já funcionar e a câmera criar atrito, mantenha o modo manual como padrão. Se nenhum modo convidar a uma segunda rodada, mude a fala e o tempo de espera antes de comprar tecnologia.

## Evidência desta entrega

[Seguro] Inspeção em navegador automatizado nas dimensões de notebook e celular. Fluxos exercitados incluem resposta manual, correção, autorização de câmera indisponível, pausa, retomada e saída automática com relógio adiantado. A trilha sintética terminou após pausa, desligamento e limite da sessão. [Seguro] No Chrome do Mac, a voz Luciana foi identificada como local e a síntese da saudação emitiu eventos de início e fim. A qualidade sonora e a saída na TV não foram avaliadas.

[Seguro] Com recortes digitais centralizados do PDF em vídeo sintético, o Chrome sugeriu círculo vermelho, quadrado azul, triângulo amarelo e quantidades 1, 2 e 3. O cartão vazio levou à recusa nos dois modos. No teste inicial com o recorte vertical deslocado, várias leituras foram recusadas. Em cenários desenhados por código, uma figura cortada também foi recusada. [Seguro] Estes ensaios não medem precisão em câmera física. Não houve teste com impressão, TV, crianças, aparelhos móveis reais, revisão educacional ou publicação.

[Seguro] A implementação editável está no próprio HTML. O primeiro bloco de script contém o reconhecimento e as respostas. O segundo controla a interface, a câmera e a fala. Fontes Baloo 2 e Nunito com licenças SIL OFL incorporadas ao arquivo.

## Repetir o ensaio técnico do controle

[Seguro] O ensaio usa Chrome, dois contextos de navegador e leitura do QR em pixels. Com a rede local ativa, execute a sala de teste em um terminal com `LILI_PORT=8732 node sala.cjs`. Em outro terminal, nesta pasta, rode `npm install --no-save --package-lock=false playwright@1.56.1 pngjs jsqr` e `node testes/controle.cjs`. Finalize a sala de teste com Control+C.

## Música e voz local

[Seguro] Nesta versão, abra a sala no Mac em http://127.0.0.1:8734/ e leia o novo QR. No celular, escolha **Dançar com a Lili**. No Mac sem controle, use **Músicas**. Os botões de pausa, retomada e volume valem também para a música. Uma resposta ou reação troca a atividade. A câmera continua opcional. A sala anterior na porta 8731 é independente e pode ser encerrada com Control+C no Terminal correspondente.

[Seguro] As três miniaturas instrumentais usam melodias e arranjos criados para o protótipo, com instruções faladas sintetizadas. Não há gravações de terceiros nem canto nas faixas. Em **Dois passinhos**, a Lili se desloca de lado. A **Valsa da nuvem** tem três tempos e balanço. Em **Dança da estátua**, a música para em três compassos e a coelha congela. Se a opção de reduzir movimento estiver ligada, a animação ampla é suprimida. A marcação é específica dessas três faixas. Mantenha o HTML junto aos demais arquivos e pastas do kit.

[Seguro] As falas em tempo real usam o [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) com [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx), síntese em português com o timbre pf_dora. O navegador da TV ou do Mac pede o áudio a um processo local, sem mandar a frase para um serviço externo. O primeiro pedido carrega o modelo. Em caso de falha, há uma alternativa pela voz do sistema. As instruções dentro dos MP3 são fixas. Use **Ouvir voz** no celular fora da dança ou **Área do adulto** no Mac para comparar as falas. O HTML aberto diretamente usa a voz do sistema.

[Seguro] A pasta .voz-local deste Mac contém o ambiente isolado e os pesos. Não estão no ZIP. Para outra instalação com Node e Python 3.12 em um Mac compatível, use Preparar voz neural.command com internet uma vez. O kit contém os MP3 prontos. Para regenerá-los com ffmpeg e o modelo instalados, execute `.voz-local/env/bin/python musicas/guias.py`. Para verificar a dança e a voz neural com a sala de ensaio da porta 8732 em execução, use `node testes/musica.cjs` com as mesmas dependências dos testes do controle.

[Seguro] Para o uso familiar, a exceção de execução musical sem lucro não autoriza por si só incorporar gravações ao produto. Consulte os [arts. 29, 46 e 93 da Lei 9.610/98](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm), o [Ministério da Cultura](https://www.gov.br/cultura/pt-br/assuntos/direitos-autorais/perguntas-frequentes/perguntas-frequentes) e o [ECAD](https://www4.ecad.org.br/servicos-digitais-informacoes-gerais/). [Seguro] Não houve análise jurídica de liberação comercial, exclusividade das composições ou direitos sobre saídas de IA.
