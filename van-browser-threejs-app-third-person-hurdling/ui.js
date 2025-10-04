export class UIManager {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.scoreLabel = document.getElementById('score-label');
        this.livesLabel = document.getElementById('lives-label');
        this.questionLabel = document.getElementById('question-label');
        this.gameOverPanel = document.getElementById('game-over-panel');
        this.finalScoreLabel = document.getElementById('final-score-label');
        this.restartButton = document.getElementById('restart-button');
        this.startPanel = document.getElementById('start-panel');
        this.startButton = document.getElementById('start-button');
        this.setupListeners();
    }

    setupListeners() {
        this.gameManager.onScoreChanged(score => this.scoreLabel.textContent = `Score: ${score}`);
        this.gameManager.onLivesChanged(lives => this.livesLabel.textContent = `Lives: ${lives}`);
        this.gameManager.onGameOver(() => {
            this.finalScoreLabel.textContent = `Final Score: ${this.gameManager.score}`;
            this.gameOverPanel.style.display = 'block';
        });
        this.gameManager.questionManager.onNewQuestion(q => this.questionLabel.textContent = q.question);

        this.restartButton.addEventListener('click', () => {
            this.gameOverPanel.style.display = 'none';
            this.gameManager.resetGame();
            this.questionLabel.textContent = '';
            this.showStartScreen();
        });

        this.startButton.addEventListener('click', () => {
            this.hideStartScreen();
            this.gameManager.startGame();
        });
    }

    showStartScreen() {
        this.startPanel.style.display = 'block';
    }

    hideStartScreen() {
        this.startPanel.style.display = 'none';
    }
}
