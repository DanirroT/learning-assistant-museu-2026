# Laboratório de aprendizagem

Portal local de apoio ao estudo dos documentos em `docs`, com tutoria sequencial, pesquisa, conjuntos temáticos de cartões, quiz, desafios, jogo de conceitos, progresso e conversas temáticas. As atividades são geradas a partir dos documentos e remetem para as fontes. A pesquisa encontra excertos por palavras-chave; as conversas utilizam o Codex autenticado.

## Executar em Linux

Precisa de Python 3 com pip, GNU Make e curl. Na primeira utilização, descarregue as dependências e a voz. Em seguida, inicie o servidor e abra <http://127.0.0.1:8000>.

```sh
make setup
make up
```

| Comando | Ação |
| --- | --- |
| `make setup` | Instala as dependências na pasta do projeto e descarrega a voz se estiver em falta. |
| `make up` | Inicia o servidor em segundo plano. |
| `make down` | Para o servidor gerido pelo Makefile. |
| `make restart` | Reinicia o servidor. |
| `make status` | Mostra se o servidor está ativo e em que endereço. |
| `make logs` | Mostra os registos e acompanha novas entradas. Use Ctrl+C para deixar de acompanhar. |
| `make rebuild` | Atualiza as dependências e reinicia o servidor. |
| `make check` | Verifica a sintaxe do Python e do JavaScript. Requer Node.js. |

Use `make up PORT=8080` para iniciar noutra porta ou `make restart PORT=8080` para mudar a porta de um servidor já ativo. O servidor escuta em `127.0.0.1`. Os registos ficam em `.local-portal/server.log`.

## Guia e capturas da interface

A secção **Ajuda** explica o percurso de tutoria, o mapa de temas, as atividades, o assistente e o painel de progresso. O [guia de utilização](AJUDA.md) inclui seis capturas reais da interface, disponíveis em [docs/ui](docs/ui).

![Página inicial do portal de aprendizagem](docs/ui/01-portal.png)

## Narração dos cartões e da tutoria

Os botões **Ouvir cartão** e **Ouvir secção** usam [Piper](https://github.com/OHF-Voice/piper1-gpl) com a [voz neural Tugão](https://huggingface.co/rhasspy/piper-voices/tree/6b9cfaa/pt/pt_PT/tug%C3%A3o/medium), em português de Portugal. Depois de `make setup`, o áudio é gerado localmente e pode ser interrompido com o mesmo botão. O modelo fica em `.local-tts/voices/` e as dependências Python em `.local-python/`.

As atividades abrem numa vista que ocupa o ecrã. Use **Voltar ao portal** ou a tecla Escape para sair. Os conjuntos temáticos incluem férias, direitos, deveres, posto de trabalho e atividades; um conjunto pode estar vazio quando os documentos não contêm referências ao tema. As seleções automáticas podem incluir passagens de diferentes contextos e devem ser confirmadas na fonte.


## Tutoria, conversa e progresso

A tutoria percorre os cinco Markdown por ordem: aviso, museus, serviços centrais, estatutos e ensino superior. Cada secção apresenta uma leitura, narração e uma pergunta de confirmação. Os cabeçalhos e fragmentos curtos são agrupados com o texto que contextualizam. A abertura do aviso tem uma pergunta de compreensão com explicação. Nas restantes secções, as perguntas de reconhecimento são geradas a partir do texto. O mapa mostra secções concluídas e pendentes. **Propõe um tema** escolhe a primeira secção ainda não concluída. A análise da função e os seus desafios ficam em `/leitura/funcao`.

O assistente e a mesa-redonda usam `codex exec` com a sessão Codex autenticada na máquina, sem uma chave de API introduzida no portal. O modelo predefinido é `gpt-5.6-sol`, configurável através de `CODEX_CHAT_MODEL`. A aplicação envia ao Codex o tema, o excerto e as mensagens recentes da conversa; os três avatares são personagens simuladas. Uma sessão válida, acesso ao modelo e ligação de rede são necessários. O histórico mantém-se apenas enquanto a conversa está aberta; não é guardado como sessão do portal.

A informação de progresso é guardada no armazenamento local do navegador e não é sincronizada entre dispositivos. As comparações confrontam períodos consecutivos da mesma duração e apresentam a percentagem de acertos no quiz em pontos percentuais. Os pontos são indicativos e referem-se aos últimos 90 dias.
