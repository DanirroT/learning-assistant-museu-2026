# Ajuda

Use o portal para estudar a função de técnico superior no Núcleo Educativo e de Exposições e explorar os documentos associados ao concurso. Pode seguir o percurso de tutoria ou escolher uma atividade para praticar um tema específico.

## Começar um percurso

1. Selecione **Propõe um tema** para abrir a primeira secção ainda por concluir. Para voltar ao ponto em que ficou, escolha **Tutoria guiada**.
2. Leia o excerto ou selecione **Ouvir secção** para o ouvir em português de Portugal. Use o mesmo botão para interromper a reprodução.
3. Responda à pergunta de confirmação. Uma resposta certa marca a secção como concluída.
4. Use **Secção seguinte** para avançar ou **Voltar ao portal** para trocar de atividade.

![Página inicial com os botões Propõe um tema e Ajuda e a lista de atividades](docs/ui/01-portal.png)

![Tutoria guiada com o texto da secção, a narração e a pergunta de confirmação](docs/ui/02-tutoria.png)

## Ver o que falta estudar

Na tutoria, abra **Mapa de temas e progresso**, abaixo da pergunta. Cada etapa mostra o número de secções concluídas e o total. Uma marca de verificação indica uma secção concluída e um círculo indica uma secção pendente. Selecione uma etapa e depois uma secção para saltar diretamente para ela, mesmo que já a tenha concluído.

![Mapa de temas com o progresso por etapa e o estado de cada secção](docs/ui/03-mapa.png)

## Praticar e consultar fontes

- **Cartões**. Escolha um conjunto temático, tente explicar o conceito e selecione **Revelar** para comparar a resposta com o excerto. Pode ouvir o cartão e marcá-lo como revisto.
- **Quiz**. Identifique de que documento vem o excerto. O resultado indica a resposta certa e dá acesso à fonte.
- **Desafios**. Formule uma resposta para o tema apresentado. Use **Ver passagem de apoio** para consultar a fonte ou **Conversar sobre este tema** para discutir a sua abordagem.
- **Jogo de conceitos**. Leia o excerto e escolha o conceito que lhe corresponde.
- **Pesquisar e aprender**. Procure palavras ou expressões. **Consultar fonte** abre o documento em Markdown. Na biblioteca, também encontra os PDFs e a [análise do posto de trabalho](/leitura/funcao).

![Cartão de estudo com o excerto revelado e controlos para ouvir ou marcar como revisto](docs/ui/04-cartoes.png)

## Conversar com o assistente

Use **Assistente de estudo** para colocar uma pergunta a partir de qualquer página. Dentro de uma atividade, **Conversar sobre este tema** dá ao diálogo o contexto da secção. Nos desafios da análise da função, o botão abre a conversa com uma sugestão de pergunta que pode editar.

Escolha **Professor** para explorar conceitos, **Responsável pela função** para discutir prioridades e decisões práticas, ou **Colega** para trocar ideias sobre o trabalho do dia a dia. Na **Mesa-redonda**, selecione **Iniciar conversa** para ouvir as três perspetivas na forma de mensagens e intervenha com perguntas ou ideias. **Pedir mais uma ronda** faz o grupo prosseguir.

![Assistente com seleção do professor, responsável pela função, colega e mesa-redonda](docs/ui/05-assistente.png)

## Acompanhar o desempenho

No painel **O seu percurso**, compare as respostas certas no quiz e o número de ações com o período imediatamente anterior. Pode escolher a última hora, seis horas, 24 horas ou sete dias. Os pontos são atribuídos pela revisão de cartões, tentativas de quiz, consulta de ajuda em desafios e conclusão de secções.

O progresso fica guardado no navegador em que estudou. Abra o mesmo endereço no mesmo perfil do navegador para o retomar. O histórico de uma conversa fica disponível enquanto essa conversa estiver aberta.

![Painel de progresso com pontos, cartões revistos, acertos e comparação de períodos](docs/ui/06-progresso.png)

## Se algo falhar

- **A narração falhou**. Se gere esta instalação, confirme que executou `make setup` para instalar o motor e descarregar a voz. Consulte os registos com `make logs`.
- **O assistente não respondeu**. Tente novamente. O servidor precisa de uma sessão Codex autenticada e de ligação à rede para gerar respostas.
