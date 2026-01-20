# Kauan's Interactive Portfolio Game 🎮

This project was created to introduce me in an interview to Nibo. I thought this to be a Mario Bros inspired game. You should use left, right and space to interact with the game. If you interact with a luck block, then appears a card introducing me.

## 🎯 About

An interactive 2D game-based portfolio presentation built with TypeScript and HTML5 Canvas. Navigate through the level, collect cards about my career, and reach the flag to complete the journey!

## 🕹️ Controls

- **← →** : Move left/right
- **SPACE** : Jump
- **ESC** : Close card
- **M** : Mute/Unmute music
- **D** : Toggle debug mode

## 🎨 Features

- ✨ Animated character with walking sprites
- 🎵 Background music and victory music
- 📄 10 interactive career cards
- 🚩 Flag animation at level completion
- 🎮 Pixel-perfect collision detection
- 🔊 Audio controls

## 🚀 How to Run

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/game2d.git
cd game2d
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open your browser at `http://localhost:5173/`

## 🛠️ Technologies

- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **HTML5 Canvas** - Graphics rendering
- **Piskel** - Sprite animation format

## 📁 Project Structure

```
game2d/
├── public/
│   └── assets/
│       ├── cards/          # Career introduction cards (1.png - 10.png)
│       ├── music/          # Background and level complete music
│       ├── scenario.png    # Level background
│       ├── flag.png        # Victory flag
│       └── kauan.piskel    # Character animation
├── src/
│   ├── main.ts            # Main game loop
│   ├── cardSystem.ts      # Card display system
│   ├── flagSystem.ts      # Flag animation
│   ├── audioSystem.ts     # Music management
│   └── collisionMap.ts    # Level collision data
└── index.html
```

## 🎮 Game Mechanics

1. **Movement**: Navigate through the scenario using arrow keys
2. **Cards**: Touch yellow blocks (tile type 2) to trigger career cards
3. **Victory**: Reach X position 6330+ to trigger the flag and victory music
4. **Collision**: Walk on solid platforms, avoid falling into holes

## 🎨 Customization

Edit `collisionMap.ts` to modify the level layout:
- `0` = Empty space (air/holes)
- `1` = Solid platform/ground (green in debug)
- `2` = Card trigger (yellow in debug)

## 📝 License

Created by Kauan for Nibo interview presentation.

---

Made with ❤️ using TypeScript and Canvas
