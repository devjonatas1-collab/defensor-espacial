class Asteroide {

    constructor(canvas) {

        this.largura = 50;
        this.altura = 50;

        this.x = Math.random() * (canvas.width - this.largura);
        this.y = -this.altura;

        this.velocidade = 2 + Math.random() * 2;

        // Escolhe aleatoriamente um dos dois desenhos
        var imagens = [
            "imagens/asteroide1.png",
            "imagens/asteroide2.png"
        ];

        this.imagem = new Image();

        var escolha = Math.floor(Math.random() * imagens.length);

        this.imagem.src = imagens[escolha];
    }

    mover() {
        this.y += this.velocidade;
    }

    desenhar(ctx) {

        if (this.imagem.complete && this.imagem.naturalWidth > 0) {

            ctx.drawImage(
                this.imagem,
                this.x,
                this.y,
                this.largura,
                this.altura
            );

        }
    }
}