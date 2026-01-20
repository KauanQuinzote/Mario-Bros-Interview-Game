// Sistema de Animação da Bandeira
export class FlagSystem {
    private flagImage: HTMLImageElement;
    private isAnimating = false;
    private hasCompleted = false;
    private currentY = 0;
    private onComplete?: () => void; // Callback quando completar
    
    // Variáveis configuráveis
    public triggerWorldX = 6340;      // Posição X que ativa a animação
    public flagX = 6340;              // Posição X da bandeira no mundo
    public flagStartY = 300;          // Posição Y inicial (bandeira baixa)
    public flagEndY = 50;             // Posição Y final (bandeira hasteada)
    public animationSpeed = 2;        // Pixels por frame (velocidade de subida)
    public flagWidth = 100;            // Largura da bandeira
    public flagHeight = 60;           // Altura da bandeira
    
    constructor(onComplete?: () => void) {
        this.flagImage = new Image();
        this.flagImage.src = '/assets/flag.png';
        this.flagImage.onerror = () => {
            console.warn('flag.png não encontrado. Adicione em public/assets/flag.png');
        };
        
        this.currentY = this.flagStartY;
        this.onComplete = onComplete;
    }
    
    // Verificar se deve iniciar a animação
    public checkTrigger(playerWorldX: number) {
        if (this.hasCompleted || this.isAnimating) {
            return;
        }
        
        if (playerWorldX >= this.triggerWorldX) {
            this.startAnimation();
        }
    }
    
    private startAnimation() {
        this.isAnimating = true;
        console.log('Animação da bandeira iniciada!');
        
        // Chamar callback quando começar a subir
        if (this.onComplete) {
            this.onComplete();
        }
    }
    
    // Atualizar a animação
    public update() {
        if (!this.isAnimating) {
            return;
        }
        
        // Mover bandeira para cima
        this.currentY -= this.animationSpeed;
        
        // Verificar se chegou ao topo
        if (this.currentY <= this.flagEndY) {
            this.currentY = this.flagEndY;
            this.isAnimating = false;
            this.hasCompleted = true;
            console.log('Bandeira hasteada com sucesso!');
        }
    }
    
    // Desenhar a bandeira
    public draw(ctx: CanvasRenderingContext2D, scrollX: number, scrollY: number) {
        // Calcular posição na tela considerando o scroll
        const screenX = this.flagX + scrollX;
        const screenY = this.currentY + scrollY;
        
        // Desenhar bandeira
        if (this.flagImage.complete && this.flagImage.naturalHeight > 0) {
            ctx.drawImage(
                this.flagImage,
                screenX,
                screenY,
                this.flagWidth,
                this.flagHeight
            );
        } else {
            // Placeholder se imagem não carregar
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(screenX, screenY, this.flagWidth, this.flagHeight);
        }
        
    }
    
    public isComplete(): boolean {
        return this.hasCompleted;
    }
    
    public isPlaying(): boolean {
        return this.isAnimating;
    }
    
    // Reset para testes
    public reset() {
        this.isAnimating = false;
        this.hasCompleted = false;
        this.currentY = this.flagStartY;
    }
}
