import { QuestionManager } from './QuestionManager.js';
import { AnswerZone } from './AnswerZone.js';
import { ParticleEffects } from './ParticleEffects.js';
import { AudioManager } from './AudioManager.js';

export class GameManager {
    constructor(scene, player, trackManager, cameraController) {
        this.scene = scene;
        this.player = player;
        this.trackManager = trackManager;
        this.cameraController = cameraController;

        this.LANE_WIDTH = 4.0;
        this.ANSWER_SPAWN_DISTANCE = 30.0;

        this.score = 0;
        this.lives = 3;
        this.currentQuestion = null;
        this.answerZones = [];
        this.isGameOver = false;
        this.isPaused = true;

        this.colors = [
            0x00ff00, // Green
            0xffff00, // Yellow
            0x66b3ff  // Sky Blue
        ];

        this.questionManager = new QuestionManager();
        this.particleEffects = new ParticleEffects(scene);
        this.audioManager = new AudioManager();

        this.scoreListeners = [];
        this.livesListeners = [];
        this.gameOverListeners = [];

        this.setupQuestionListener();
    }

    setupQuestionListener() {
        this.questionManager.onNewQuestion((question) => {
            this.currentQuestion = question;
            this.spawnAnswerZones(question);
        });
    }

    spawnAnswerZones(questionData) {
        // Clear previous answer zones
        this.answerZones.forEach(zone => {
            this.scene.remove(zone.group);
        });
        this.answerZones = [];

        const answers = questionData.answers;
        const correctIndex = questionData.correct;

        for (let i = 0; i < 3; i++) {
            const laneX = (i - 1) * this.LANE_WIDTH;
            const spawnZ = this.player.mesh.position.z - this.ANSWER_SPAWN_DISTANCE;

            const isCorrect = (i === correctIndex);
            const zone = new AnswerZone(
                this.scene,
                answers[i],
                isCorrect,
                this.colors[i],
                laneX,
                spawnZ
            );

            this.answerZones.push(zone);
        }
    }

    update(delta) {
        if (this.isPaused) return;
        this.questionManager.update(delta);
        this.checkCollisions();
    }

    checkCollisions() {
        if (this.answerZones.length === 0) return;

        const playerBox = this.player.detectorBox;

        for (let i = this.answerZones.length - 1; i >= 0; i--) {
            const zone = this.answerZones[i];
            if (zone.boundingBox.intersectsBox(playerBox)) {
                this.checkAnswer(zone);
                break; // Only check one answer at a time
            }
        }
    }

    checkAnswer(answerZone) {
        const position = answerZone.group.position;

        if (!answerZone.isCorrect) {
            this.loseLife();
            this.particleEffects.spawnWrongEffect(position);
            this.audioManager.playWrongSound();
        } else {
            this.addScore(10);
            this.particleEffects.spawnCorrectEffect(position);
            this.audioManager.playCorrectSound();
        }

        // Remove all answer zones
        this.answerZones.forEach(zone => {
            this.scene.remove(zone.group);
        });
        this.answerZones = [];
    }

    addScore(points) {
        this.score += points;
        this.notifyScoreListeners(this.score);
    }

    loseLife() {
        this.lives -= 1;
        this.notifyLivesListeners(this.lives);
        if (this.lives <= 0) {
            this.triggerGameOver();
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        this.isPaused = true;
        this.notifyGameOverListeners();
    }

    startGame() {
        this.isPaused = false;
        this.audioManager.resume();
    }

    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.isGameOver = false;
        this.isPaused = true;

        // Clear answer zones
        this.answerZones.forEach(zone => {
            this.scene.remove(zone.group);
        });
        this.answerZones = [];

        this.questionManager.reset();
        this.player.reset();
        if (this.trackManager) {
            this.trackManager.reset();
        }
        if (this.cameraController) {
            this.cameraController.reset();
        }

        this.notifyScoreListeners(this.score);
        this.notifyLivesListeners(this.lives);
    }

    // Event listeners
    onScoreChanged(callback) {
        this.scoreListeners.push(callback);
    }

    onLivesChanged(callback) {
        this.livesListeners.push(callback);
    }

    onGameOver(callback) {
        this.gameOverListeners.push(callback);
    }

    notifyScoreListeners(score) {
        this.scoreListeners.forEach(callback => callback(score));
    }

    notifyLivesListeners(lives) {
        this.livesListeners.forEach(callback => callback(lives));
    }

    notifyGameOverListeners() {
        this.gameOverListeners.forEach(callback => callback());
    }
}
