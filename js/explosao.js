
// Carrega a imagem da explosão uma única vez
var imagemExplosao = new Image();
imagemExplosao.src = "imagens/explosao.png";

class Explosao {
    constructor(x, y) {
        this.x = x;
        this.y = y;

        this.largura = 48;
        this.altura = 48;

        this.quadro = 0;
        this.contador = 0;
        this.intervalo = 5;

        this.finalizada = false;

        // Reutiliza a imagem já carregada
        this.imagem = imagemExplosao;
    }

    atualizar() {
        if (!this.imagem.complete || this.imagem.naturalWidth === 0) {
            return;
        }

        this.contador++;

        if (this.contador >= this.intervalo) {
            this.contador = 0;
            this.quadro++;

            if (this.quadro >= 7) {
                this.finalizada = true;
            }
        }
    }

    desenhar(ctx) {
        if (
            this.imagem.complete &&
            this.imagem.naturalWidth > 0 &&
            !this.finalizada
        ) {
            ctx.drawImage(
                this.imagem,
                this.quadro * 48,
                0,
                48,
                48,
                this.x,
                this.y,
                this.largura,
                this.altura
            );
        }
    }
}
