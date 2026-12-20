
window.onload = function() {

    var canvas = document.getElementById("tela");
    var botaoReiniciar = document.getElementById("reiniciar");
    var botaoPausa = document.getElementById("botaoPausa");
    var ctx = canvas.getContext("2d");


    // Música de fundo
    var musicaFundo = new Audio("sons/musica_de_fundo.mp3");

    musicaFundo.loop = true;
    musicaFundo.volume = 0.25;

    // Começa a carregar a música assim que o jogo abre
    musicaFundo.preload = "auto";
    musicaFundo.load();

    // Inicia a música na primeira interação do jogador
    function iniciarMusica() {

        if (musicaFundo.paused) {

            musicaFundo.play().catch(function(erro) {
                console.log("Não foi possível iniciar a música:", erro);
            });

        }
    }

    // Detecta a primeira tecla pressionada
    document.addEventListener("keydown", iniciarMusica, { once: true });

    // Detecta o primeiro clique na tela
    document.addEventListener("pointerdown", iniciarMusica, { once: true });

    // Som do laser
    var somLazer = new Audio("sons/som_lazer.mp3");
    somLazer.volume = 0.5;  

    // Sons das explosões
    var somExplosaoAlto = new Audio("sons/som_alto_explosao.mp3");
    somExplosaoAlto.volume = 0.7;

    var somExplosaoMedio = new Audio("sons/som_medio_explosao.mp3");
    somExplosaoMedio.volume = 0.5;

    // Toca um dos sons de explosão aleatoriamente
    function tocarSomExplosao() {

        var somEscolhido = Math.random() < 0.5
            ? somExplosaoAlto
            : somExplosaoMedio;

        somEscolhido.currentTime = 0;

        somEscolhido.play().catch(function(erro) {
            console.log("Não foi possível tocar a explosão:", erro);
        });
    }


    // Elementos do painel educativo
    var painelPergunta = document.getElementById("painelPergunta");
    var categoriaPergunta = document.getElementById("categoriaPergunta");
    var textoPergunta = document.getElementById("textoPergunta");
    var alternativas = document.getElementById("alternativas");
    var feedbackPergunta = document.getElementById("feedbackPergunta");
    var continuarPergunta = document.getElementById("continuarPergunta");

    // Garante que os painéis comecem escondidos
    painelPergunta.style.display = "none";
    continuarPergunta.style.display = "none";


    // Imagem de fundo
    var fundo = new Image();
    fundo.src = "imagens/fundo-espaco.png";

    var fundoY = 0;
    var velocidadeFundo = 2;

    console.log("Jogo iniciado!");


    // Elementos do jogo
    var teclado = new Teclado(document);
    var nave = new Nave();
    var tiros = [];

    var asteroides = [];
    var explosoes = [];
    var contadorAsteroides = 0;

    var pontuacao = 0;
    var vidas = 3;

    var alertaBarreira = 0;


    // Especial: escudo de energia
    var escudoAtivo = false;
    var tempoEscudo = 0;
    var duracaoEscudo = 60 * 5;


    // Controle do sistema educativo
    var perguntaAtual = null;
    var jogoPausado = false;
    var pausaManual = false;
    var asteroidesDestruidos = 0;

    // Quantidade variável de asteroides para a próxima pergunta
    var quantidades = [3, 5, 6, 8];

    var proximaPerguntaEm =
        quantidades[Math.floor(Math.random() * quantidades.length)];


    // Controle das perguntas já utilizadas
    var perguntasDisponiveis = [];
    var ultimaPerguntaIndex = -1;


    // Controle da animação
    var quadroPendente = null;


    // Efeitos visuais quando o jogador perde uma vida
    var tempoTremor = 0;
    var intensidadeTremor = 7;
    var tempoClarão = 0;


    // Aplica o impacto da perda de uma vida
    function perderVida() {

        if (vidas > 0) {
            vidas--;

            // Tremor por alguns quadros
            tempoTremor = 12;

            // Clarão vermelho
            tempoClarão = 10;
        }
    }


    // Desenha o clarão vermelho sobre a tela
    function desenharClarão() {

        if (tempoClarão > 0) {

            ctx.save();

            var opacidade = (tempoClarão / 10) * 0.22;

            ctx.fillStyle = "rgba(255, 0, 0, " + opacidade + ")";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.restore();

            tempoClarão--;
        }
    }



    // Sorteia uma pergunta aleatória, sem repetir
    function sortearPergunta() {

        var banco = window.bancoDePerguntas;

        if (!Array.isArray(banco) || banco.length === 0) {
            console.error("Banco de perguntas não encontrado!");
            return null;
        }

        // Inicia um novo ciclo quando todas as perguntas forem usadas
        if (perguntasDisponiveis.length === 0) {

            for (var i = 0; i < banco.length; i++) {
                perguntasDisponiveis.push(i);
            }

            // Embaralha as perguntas
            for (var i = perguntasDisponiveis.length - 1; i > 0; i--) {

                var j = Math.floor(Math.random() * (i + 1));

                var temporaria = perguntasDisponiveis[i];

                perguntasDisponiveis[i] = perguntasDisponiveis[j];

                perguntasDisponiveis[j] = temporaria;
            }

            // Evita repetir a última pergunta do ciclo anterior
            if (
                perguntasDisponiveis.length > 1 &&
                perguntasDisponiveis[perguntasDisponiveis.length - 1] === ultimaPerguntaIndex
            ) {

                var troca = Math.floor(
                    Math.random() * (perguntasDisponiveis.length - 1)
                );

                var temporaria = perguntasDisponiveis[perguntasDisponiveis.length - 1];

                perguntasDisponiveis[perguntasDisponiveis.length - 1] =
                    perguntasDisponiveis[troca];

                perguntasDisponiveis[troca] = temporaria;
            }
        }

        // Retira uma pergunta da lista disponível
        var indice = perguntasDisponiveis.pop();

        ultimaPerguntaIndex = indice;

        return banco[indice];
    }



    // Exibe a pergunta e suas alternativas
    function mostrarPergunta() {

        perguntaAtual = sortearPergunta();

        if (!perguntaAtual) {

            jogoPausado = false;
            botaoPausa.disabled = false;

            atualizar();

            return;
        }

        categoriaPergunta.textContent =
            perguntaAtual.categoria + " | " +
            perguntaAtual.dificuldade;

        textoPergunta.textContent =
            perguntaAtual.pergunta;

        alternativas.innerHTML = "";
        feedbackPergunta.textContent = "";

        continuarPergunta.style.display = "none";

        
        // Cria uma lista com as posições originais das alternativas
        var ordemAlternativas = [];

        for (var i = 0; i < perguntaAtual.alternativas.length; i++) {
            ordemAlternativas.push(i);
        }

        // Embaralha as posições das alternativas
        for (var i = ordemAlternativas.length - 1; i > 0; i--) {

            var j = Math.floor(Math.random() * (i + 1));

            var temporaria = ordemAlternativas[i];

            ordemAlternativas[i] = ordemAlternativas[j];

            ordemAlternativas[j] = temporaria;
        }

        // Exibe as alternativas na nova ordem
        for (var i = 0; i < ordemAlternativas.length; i++) {

            var indiceOriginal = ordemAlternativas[i];

            var botao = document.createElement("button");

            botao.className = "alternativa";

            botao.textContent =
                perguntaAtual.alternativas[indiceOriginal];

            // Mantém a identificação da resposta correta
            botao.onclick = (function(indice) {

                return function() {
                    responderPergunta(indice);
                };

            })(indiceOriginal);

            alternativas.appendChild(botao);
        }


        painelPergunta.style.display = "block";

        // Pausa a música durante a pergunta
        musicaFundo.pause();

        // Desativa a pausa manual durante as perguntas
        botaoPausa.disabled = true;
    }



    // Verifica a resposta do jogador
    function responderPergunta(resposta) {

        if (!jogoPausado || !perguntaAtual) {
            return;
        }

        var botoes = alternativas.querySelectorAll("button");

        // Identifica o texto da resposta escolhida e da correta
        var textoEscolhido = perguntaAtual.alternativas[resposta];
        var textoCorreto = perguntaAtual.alternativas[perguntaAtual.correta];

        // Impede novas respostas
        for (var i = 0; i < botoes.length; i++) {
            botoes[i].disabled = true;

            botoes[i].style.backgroundColor = "";
            botoes[i].style.borderColor = "";
            botoes[i].style.color = "";
        }

        // Percorre os botões na ordem em que aparecem na tela
        for (var i = 0; i < botoes.length; i++) {

            var textoBotao = botoes[i].textContent;

            if (textoBotao === textoCorreto) {

                // A resposta correta sempre fica verde
                botoes[i].style.backgroundColor = "#174C35";
                botoes[i].style.borderColor = "#45D483";
                botoes[i].style.color = "#70F0A6";

            } else if (textoBotao === textoEscolhido) {

                // A resposta errada escolhida fica vermelha
                botoes[i].style.backgroundColor = "#592727";
                botoes[i].style.borderColor = "#ff5555";
                botoes[i].style.color = "#ff9999";
            }
        }

        if (resposta === perguntaAtual.correta) {

            // Ativa o escudo quando acerta
            escudoAtivo = true;
            tempoEscudo = duracaoEscudo;

            feedbackPergunta.textContent = "";

        } else {

            // Desconta 20 pontos efetivos
            pontuacao = Math.max(0, pontuacao - 30);

            feedbackPergunta.textContent = "";
        }

        continuarPergunta.style.display = "none";

        setTimeout(function() {

            painelPergunta.style.display = "none";

            jogoPausado = false;

            botaoPausa.disabled = false;

            musicaFundo.play().catch(function(erro) {
                console.log("Não foi possível retomar a música:", erro);
            });

            atualizar();

        }, 2000);
    }





    // Continua o jogo após responder
    continuarPergunta.onclick = function() {

        if (!jogoPausado) {
            return;
        }

        painelPergunta.style.display = "none";

        jogoPausado = false;

        botaoPausa.disabled = false;

        musicaFundo.play().catch(function(erro) {
            console.log("Não foi possível retomar a música:", erro);
        });

        atualizar();
    };



    // Desenha a mensagem de jogo pausado
    function desenharPausa() {

        ctx.fillStyle = "rgba(5, 10, 30, 0.75)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#55d6ff";
        ctx.font = "bold 48px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "JOGO PAUSADO",
            canvas.width / 2,
            canvas.height / 2
        );

        ctx.fillStyle = "#45D483";
        ctx.font = "22px Arial";

        ctx.fillText(
            "Clique em CONTINUAR para voltar",
            canvas.width / 2,
            canvas.height / 2 + 45
        );
    }



    // Controle do botão de pausa
    botaoPausa.onclick = function() {

        // Não permite pausar durante perguntas ou Game Over
        if (vidas <= 0 || jogoPausado) {
            return;
        }

        // Se o jogo estiver rodando, pausa
        if (!pausaManual) {

            pausaManual = true;

            botaoPausa.textContent = "CONTINUAR";

            // Pausa a música
            musicaFundo.pause();

            // Cancela o próximo quadro da animação
            if (quadroPendente !== null) {

                cancelAnimationFrame(quadroPendente);

                quadroPendente = null;
            }

            desenharPausa();

        } else {

            // Retoma o jogo
            pausaManual = false;

            botaoPausa.textContent = "PAUSAR";

            // Retoma a música
            musicaFundo.play().catch(function(erro) {
                console.log("Não foi possível retomar a música:", erro);
            });

            atualizar();
        }
    };



    // Reiniciar o jogo
    botaoReiniciar.onclick = function() {

        // Reinicia a música desde o começo
        musicaFundo.currentTime = 0;

        musicaFundo.play().catch(function(erro) {
            console.log("Não foi possível iniciar a música:", erro);
        });

        pontuacao = 0;
        vidas = 3;

        // Limpa os efeitos de impacto
        tempoTremor = 0;
        tempoClarão = 0;

        alertaBarreira = 0;

        // Reinicia o escudo
        escudoAtivo = false;
        tempoEscudo = 0;

        nave.x = 375;
        nave.y = 500;

        tiros = [];
        asteroides = [];
        explosoes = [];

        contadorAsteroides = 0;
        asteroidesDestruidos = 0;

        // Sorteia uma nova quantidade de asteroides
        proximaPerguntaEm =
            quantidades[Math.floor(Math.random() * quantidades.length)];

        fundoY = 0;

        // Reinicia o sistema educativo
        perguntaAtual = null;
        jogoPausado = false;
        pausaManual = false;

        perguntasDisponiveis = [];
        ultimaPerguntaIndex = -1;

        // Restaura o botão de pausa
        botaoPausa.disabled = false;
        botaoPausa.textContent = "PAUSAR";

        painelPergunta.style.display = "none";
        continuarPergunta.style.display = "none";

        botaoReiniciar.style.display = "none";

        atualizar();
    };



    // Disparo da nave
    teclado.disparou(ESPACO, function() {

        // Não permite disparar durante perguntas ou pausas
        if (jogoPausado || pausaManual || vidas <= 0) {
            return;
        }

        var x = nave.x + nave.largura / 2 - 12;
        var y = nave.y;

        // Toca o som do laser
        somLazer.currentTime = 0;
        somLazer.play().catch(function(erro) {
            console.log("Não foi possível tocar o laser:", erro);
        });

        tiros.push(new Tiro(x, y));
    });



    // Função principal do jogo
    function atualizar() {

        // Impede atualizações durante pausas
        if (pausaManual || jogoPausado) {
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);


        // Inicia o efeito de tremor da tela
        ctx.save();

        var tremorX = 0;
        var tremorY = 0;

        if (tempoTremor > 0) {

            tremorX = (Math.random() - 0.5) * intensidadeTremor;
            tremorY = (Math.random() - 0.5) * intensidadeTremor;

            tempoTremor--;
        }

        ctx.translate(tremorX, tremorY);


        // Movimento contínuo do fundo
        fundoY += velocidadeFundo;

        if (fundo.complete && fundo.naturalWidth > 0) {

            ctx.drawImage(
                fundo,
                0,
                fundoY,
                canvas.width,
                canvas.height
            );

            ctx.drawImage(
                fundo,
                0,
                fundoY - canvas.height,
                canvas.width,
                canvas.height
            );

            if (fundoY >= canvas.height) {
                fundoY = 0;
            }
        }


        // Camada escura
        ctx.fillStyle = "rgba(5, 10, 30, 0.45)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);


        // Barreira de proteção
        if (alertaBarreira > 0) {

            ctx.fillStyle = alertaBarreira % 8 < 4
                ? "#ff3030"
                : "#ff8888";

            alertaBarreira--;

        } else {

            ctx.fillStyle = "#45D483";
        }

        ctx.fillRect(
            0,
            canvas.height - 18,
            canvas.width,
            3
        );


        // Verifica se o jogador perdeu todas as vidas
        if (vidas <= 0) {

            musicaFundo.pause();
            musicaFundo.currentTime = 0;

            botaoReiniciar.style.display = "block";

            // Desativa o botão de pausa
            botaoPausa.disabled = true;

            ctx.fillStyle = "#ff0000";
            ctx.font = "bold 50px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                "GAME OVER",
                canvas.width / 2,
                canvas.height / 2
            );

            ctx.fillStyle = "#ffffff";
            ctx.font = "24px Arial";

            ctx.fillText(
                "Pontuação final: " + pontuacao,
                canvas.width / 2,
                canvas.height / 2 + 50
            );

            ctx.restore();
            desenharClarão();

            return;
        }


        // Marcadores em verde
        ctx.font = "24px Arial";
        ctx.fillStyle = "#45D483";

        ctx.textAlign = "left";

        ctx.fillText(
            "Pontos: " + pontuacao,
            30,
            35
        );

        ctx.textAlign = "right";

        ctx.fillText(
            "Vidas: " + vidas,
            770,
            35
        );


        // Verifica as teclas pressionadas
        var teclas = {
            esquerda: teclado.pressionada(SETA_ESQUERDA),
            direita: teclado.pressionada(SETA_DIREITA),
            cima: teclado.pressionada(SETA_ACIMA),
            baixo: teclado.pressionada(SETA_ABAIXO)
        };


        // Atualiza e desenha a nave
        nave.mover(teclas, canvas);
        nave.desenhar(ctx);


        // Desenha o escudo de energia enquanto estiver ativo
        if (escudoAtivo) {

            var centroX = nave.x + nave.largura / 2;
            var centroY = nave.y + nave.altura / 2;
            var raioEscudo = Math.max(nave.largura, nave.altura) * 0.8;

            ctx.save();

            // Brilho externo
            ctx.beginPath();
            ctx.arc(centroX, centroY, raioEscudo + 5, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(85, 214, 255, 0.35)";
            ctx.lineWidth = 8;
            ctx.stroke();

            // Borda principal do escudo
            ctx.beginPath();
            ctx.arc(centroX, centroY, raioEscudo, 0, Math.PI * 2);
            ctx.strokeStyle = "#55d6ff";
            ctx.lineWidth = 3;
            ctx.stroke();

            // Reflexo interno
            ctx.beginPath();
            ctx.arc(centroX, centroY, raioEscudo - 5, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(180, 245, 255, 0.55)";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.restore();

            // Indicador do escudo
            ctx.fillStyle = "#55d6ff";
            ctx.font = "bold 16px Arial";
            ctx.textAlign = "center";
            ctx.fillText("ESCUDO ATIVO", canvas.width / 2, 35);

            // O tempo só diminui enquanto a partida está rodando
            tempoEscudo--;

            if (tempoEscudo <= 0) {
                escudoAtivo = false;
                tempoEscudo = 0;
            }
        }


        // Cria novos asteroides
        contadorAsteroides++;

        if (contadorAsteroides >= 100) {

            asteroides.push(new Asteroide(canvas));

            contadorAsteroides = 0;
        }


        // Atualiza e desenha os tiros
        for (var i = tiros.length - 1; i >= 0; i--) {

            tiros[i].mover();
            tiros[i].desenhar(ctx);

            if (tiros[i].y + tiros[i].altura < 0) {
                tiros.splice(i, 1);
            }
        }


        // Atualiza e desenha os asteroides
        for (var i = asteroides.length - 1; i >= 0; i--) {

            asteroides[i].mover();


            // Verifica colisão entre nave e asteroide
            if (
                nave.x < asteroides[i].x + asteroides[i].largura &&
                nave.x + nave.largura > asteroides[i].x &&
                nave.y < asteroides[i].y + asteroides[i].altura &&
                nave.y + nave.altura > asteroides[i].y
            ) {

                if (escudoAtivo) {
                // O escudo absorve a colisão e destrói o asteroide
                explosoes.push(
                    new Explosao(
                        asteroides[i].x,
                        asteroides[i].y
                    )
                );

                tocarSomExplosao();

            } else {

                // Sem escudo, a colisão retira uma vida
                perderVida();

                // Som médio quando o asteroide atinge a nave
                somExplosaoMedio.currentTime = 0;

                somExplosaoMedio.play().catch(function(erro) {
                    console.log("Não foi possível tocar o impacto:", erro);
                });
            }

                asteroides.splice(i, 1);

                continue;
            }


            // Verifica se algum tiro acertou o asteroide
            for (var j = tiros.length - 1; j >= 0; j--) {

                if (tiros[j].colidiuCom(asteroides[i])) {

                    // Cria uma explosão
                    explosoes.push(
                        new Explosao(
                            asteroides[i].x,
                            asteroides[i].y
                        )
                    );

                    tocarSomExplosao();

                    pontuacao += 10;

                    // Remove o tiro
                    tiros.splice(j, 1);

                    // Remove o asteroide
                    asteroides.splice(i, 1);

                    // Conta os asteroides destruídos
                    asteroidesDestruidos++;


                    // Apresenta uma pergunta após a quantidade sorteada
                    if (asteroidesDestruidos >= proximaPerguntaEm) {

                        // Zera a contagem
                        asteroidesDestruidos = 0;

                        // Sorteia a quantidade para a próxima pergunta
                        proximaPerguntaEm =
                            quantidades[Math.floor(Math.random() * quantidades.length)];

                        jogoPausado = true;

                        mostrarPergunta();

                        // Interrompe a atualização do jogo
                        ctx.restore();
                        desenharClarão();
                        return;
                    }

                    break;
                }
            }


            // Desenha o asteroide se ainda existir
            if (asteroides[i]) {

                asteroides[i].desenhar(ctx);

                if (asteroides[i].y > canvas.height) {

                    perderVida();

                    // Toca um som de explosão quando o asteroide atinge a barreira
                    tocarSomExplosao();

                    alertaBarreira = 40;

                    asteroides.splice(i, 1);
                }
            }
        }


        // Atualiza e desenha as explosões
        for (var k = explosoes.length - 1; k >= 0; k--) {

            explosoes[k].atualizar();
            explosoes[k].desenhar(ctx);

            // Remove explosões finalizadas
            if (explosoes[k].finalizada) {
                explosoes.splice(k, 1);
            }
        }


        // Restaura a posição normal da tela
        ctx.restore();

        // Desenha o clarão vermelho, se estiver ativo
        desenharClarão();


        // Próximo quadro da animação
        quadroPendente = requestAnimationFrame(function() {

            quadroPendente = null;

            atualizar();

        });
    }


    // Inicia o jogo
    atualizar();

};
