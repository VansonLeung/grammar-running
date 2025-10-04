import { QuestionManager, AnswerZone } from './questions.js';
import { ParticleEffects } from './effects.js';
import { AudioManager } from './audio.js';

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
        this.colors = [0x00ff00, 0xffff00, 0x66b3ff];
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
        this.answerZones.forEach(zone => this.scene.remove(zone.group));
        this.answerZones = [];
        for (let i = 0; i < 3; i++) {
            const zone = new AnswerZone(
                this.scene,
                questionData.answers[i],
                i === questionData.correct,
                this.colors[i],
                (i - 1) * this.LANE_WIDTH,
                this.player.mesh.position.z - this.ANSWER_SPAWN_DISTANCE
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
        if (!this.answerZones.length) return;
        const playerBox = this.player.detectorBox;
        for (let i = this.answerZones.length - 1; i >= 0; i--) {
            const zone = this.answerZones[i];
            if (zone.boundingBox.intersectsBox(playerBox)) {
                this.checkAnswer(zone);
                break;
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
        this.answerZones.forEach(zone => this.scene.remove(zone.group));
        this.answerZones = [];
    }

    addScore(points) {
        this.score += points;
        this.scoreListeners.forEach(cb => cb(this.score));
    }

    loseLife() {
        this.lives--;
        this.livesListeners.forEach(cb => cb(this.lives));
        if (this.lives <= 0) this.triggerGameOver();
    }

    triggerGameOver() {
        this.isGameOver = true;
        this.isPaused = true;
        this.gameOverListeners.forEach(cb => cb());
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
        this.answerZones.forEach(zone => this.scene.remove(zone.group));
        this.answerZones = [];
        this.questionManager.reset();
        this.player.reset();
        this.trackManager?.reset();
        this.cameraController?.reset();
        this.scoreListeners.forEach(cb => cb(this.score));
        this.livesListeners.forEach(cb => cb(this.lives));
    }

    onScoreChanged(callback) { this.scoreListeners.push(callback); }
    onLivesChanged(callback) { this.livesListeners.push(callback); }
    onGameOver(callback) { this.gameOverListeners.push(callback); }
}
