export class UIManager {
    constructor(gameManager) {
        this.gameManager = gameManager;

        // Get UI elements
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
        // Listen to game manager events
        this.gameManager.onScoreChanged((score) => this.updateScore(score));
        this.gameManager.onLivesChanged((lives) => this.updateLives(lives));
        this.gameManager.onGameOver(() => this.showGameOver());

        // Listen to question manager events
        this.gameManager.questionManager.onNewQuestion((question) => {
            this.updateQuestion(question.question);
        });

        // Restart button
        this.restartButton.addEventListener('click', () => this.restart());

        // Start button
        this.startButton.addEventListener('click', () => this.start());
    }

    updateScore(score) {
        this.scoreLabel.textContent = `Score: ${score}`;
    }

    updateLives(lives) {
        this.livesLabel.textContent = `Lives: ${lives}`;
    }

    updateQuestion(questionText) {
        this.questionLabel.textContent = questionText;
    }

    showGameOver() {
        this.finalScoreLabel.textContent = `Final Score: ${this.gameManager.score}`;
        this.gameOverPanel.style.display = 'block';
    }

    hideGameOver() {
        this.gameOverPanel.style.display = 'none';
    }

    restart() {
        this.hideGameOver();
        this.gameManager.resetGame();
        this.questionLabel.textContent = '';
        this.showStartScreen();
    }

    start() {
        this.hideStartScreen();
        this.gameManager.startGame();
    }

    showStartScreen() {
        this.startPanel.style.display = 'block';
    }

    hideStartScreen() {
        this.startPanel.style.display = 'none';
    }
}
