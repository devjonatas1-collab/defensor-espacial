
var imagemLaser = new Image();
imagemLaser.src = "imagens/laser.png";

class Tiro {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.largura = 24;
        this.altura = 32;
        this.velocidade = 8;
    }

    mover() {
        this.y -= this.velocidade;
    }

    desenhar(ctx) {
        if (imagemLaser.complete && imagemLaser.naturalWidth > 0) {
            ctx.drawImage(
                imagemLaser,
                this.x,
                this.y,
                this.largura,
                this.altura
            );
        }
    }

    colidiuCom(asteroide) {
        return (
            this.x < asteroide.x + asteroide.largura &&
            this.x + this.largura > asteroide.x &&
            this.y < asteroide.y + asteroide.altura &&
            this.y + this.altura > asteroide.y
        );
    }
}
