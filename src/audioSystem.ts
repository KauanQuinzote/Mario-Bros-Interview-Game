// Sistema de Áudio/Música
export class AudioSystem {
    private bgMusic: HTMLAudioElement;
    private levelCompleteMusic: HTMLAudioElement;
    private isMuted = false;
    private currentMusic: HTMLAudioElement;
    
    constructor() {
        this.bgMusic = new Audio('/assets/music/background.mp3');
        this.bgMusic.loop = true;
        this.bgMusic.volume = 0.5; // 50% volume
        
        this.levelCompleteMusic = new Audio('/assets/music/level complete.mp3');
        this.levelCompleteMusic.loop = false; // Não repetir
        this.levelCompleteMusic.volume = 0.5;
        
        this.currentMusic = this.bgMusic;
    }
    
    public playMusic() {
        this.currentMusic.play().catch(err => {
            console.log('Erro ao tocar música (interação necessária):', err);
        });
    }
    
    public pauseMusic() {
        this.currentMusic.pause();
    }
    
    public playLevelComplete() {
        // Parar música de fundo
        this.bgMusic.pause();
        this.bgMusic.currentTime = 0;
        
        // Tocar música de conclusão
        this.currentMusic = this.levelCompleteMusic;
        this.levelCompleteMusic.muted = this.isMuted;
        this.levelCompleteMusic.play().catch(err => {
            console.log('Erro ao tocar música de conclusão:', err);
        });
        
        console.log('🎉 Música de conclusão iniciada!');
    }
    
    public toggleMute() {
        this.isMuted = !this.isMuted;
        this.bgMusic.muted = this.isMuted;
        this.levelCompleteMusic.muted = this.isMuted;
        return this.isMuted;
    }
    
    public setVolume(volume: number) {
        const vol = Math.max(0, Math.min(1, volume));
        this.bgMusic.volume = vol;
        this.levelCompleteMusic.volume = vol;
    }
    
    public isMusicMuted(): boolean {
        return this.isMuted;
    }
}
