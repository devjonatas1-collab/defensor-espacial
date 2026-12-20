
class Nave {
    constructor() {
        this.x = 375;
        this.y = 500;
        this.largura = 50;
        this.altura = 50;
        this.velocidade = 5;

        this.imagem = new Image();
        this.imagem.src = "imagens/foguete.png";

        // Começa com o primeiro sprite
        this.quadro = 0;
    }

    mover(teclas, tela) {

        // Posição padrão: nave de frente
        this.quadro = 0;

        // Cima e baixo: primeiro sprite
        if (teclas.cima) {
            this.y -= this.velocidade;
            this.quadro = 0;
        }

        if (teclas.baixo) {
            this.y += this.velocidade;
            this.quadro = 0;
        }

        // Direita: segundo sprite
        if (teclas.direita) {
            this.x += this.velocidade;
            this.quadro = 2;
        }

        // Esquerda: terceiro sprite
        if (teclas.esquerda) {
            this.x -= this.velocidade;
            this.quadro = 1;
        }

        // Limites da tela
        this.x = Math.max(0, Math.min(
            this.x,
            tela.width - this.largura
        ));

        this.y = Math.max(0, Math.min(
            this.y,
            tela.height - this.altura
        ));
    }

    desenhar(ctx) {
        if (this.imagem.complete && this.imagem.naturalWidth > 0) {

            var larguraQuadro = this.imagem.naturalWidth / 3;
            var alturaQuadro = this.imagem.naturalHeight;

            ctx.drawImage(
                this.imagem,
                this.quadro * larguraQuadro,
                0,
                larguraQuadro,
                alturaQuadro,
                this.x,
                this.y,
                this.largura,
                this.altura
            );
        }
    }
}
