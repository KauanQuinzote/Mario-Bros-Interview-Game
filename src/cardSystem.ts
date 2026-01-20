// Sistema de Cards da Carreira
export class CardSystem {
    private cards: HTMLImageElement[] = [];
    private currentCardIndex = 0;
    private isCardVisible = false;
    private totalCards = 10;
    private lastTriggerPosition = -1; // Prevenir múltiplos triggers
    
    constructor() {
        this.loadCards();
    }
    
    private loadCards() {
        for (let i = 1; i <= this.totalCards; i++) {
            const img = new Image();
            img.src = `/assets/cards/${i}.png`;
            img.onerror = () => {
                console.warn(`Card ${i}.png não encontrado. Adicione em public/assets/cards/`);
            };
            this.cards.push(img);
        }
    }
    
    // Chamado quando personagem encosta em tile 2
    public triggerCard(worldX: number) {
        // Prevenir múltiplos triggers na mesma posição
        const tileX = Math.floor(worldX / 49);
        if (tileX === this.lastTriggerPosition) {
            return;
        }
        
        this.lastTriggerPosition = tileX;
        this.showCard();
    }
    
    public showCard() {
        if (this.currentCardIndex < this.totalCards) {
            this.isCardVisible = true;
            console.log(`Exibindo card ${this.currentCardIndex + 1}/${this.totalCards}`);
        }
    }
    
    public hideCard() {
        if (this.isCardVisible) {
            this.isCardVisible = false;
            this.currentCardIndex++;
            console.log(`Card fechado. Próximo: ${this.currentCardIndex + 1}/${this.totalCards}`);
        }
    }
    
    public draw(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number) {
        if (!this.isCardVisible || this.currentCardIndex >= this.totalCards) {
            return;
        }
        
        const currentCard = this.cards[this.currentCardIndex];
        
        if (!currentCard.complete) {
            // Card ainda carregando
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
            ctx.fillStyle = '#fff';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Carregando...', canvasWidth/2, canvasHeight/2);
            return;
        }
        
        // Fundo escuro semi-transparente
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // Calcular dimensões para centralizar o card
        const maxWidth = canvasWidth * 0.8;
        const maxHeight = canvasHeight * 0.8;
        
        let cardWidth = currentCard.width;
        let cardHeight = currentCard.height;
        
        // Redimensionar se necessário
        const scale = Math.min(
            maxWidth / cardWidth,
            maxHeight / cardHeight,
            1
        );
        
        cardWidth *= scale;
        cardHeight *= scale;
        
        const x = (canvasWidth - cardWidth) / 2;
        const y = (canvasHeight - cardHeight) / 2;
        
        // Desenhar borda
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.strokeRect(x - 5, y - 5, cardWidth + 10, cardHeight + 10);
        
        // Desenhar card
        ctx.drawImage(currentCard, x, y, cardWidth, cardHeight);
        
        // Instruções
        ctx.fillStyle = '#fff';
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(
            'Pressione ESC para continuar',
            canvasWidth / 2,
            y + cardHeight + 35
        );
        
        // Contador de cards
        ctx.font = '14px Arial';
        ctx.fillText(
            `Card ${this.currentCardIndex + 1} de ${this.totalCards}`,
            canvasWidth / 2,
            y - 20
        );
    }
    
    public isVisible(): boolean {
        return this.isCardVisible;
    }
    
    public resetTrigger() {
        this.lastTriggerPosition = -1;
    }
    
    public getCurrentIndex(): number {
        return this.currentCardIndex;
    }
    
    public getTotalCards(): number {
        return this.totalCards;
    }
}
