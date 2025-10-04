import * as THREE from 'three';
import { QUESTIONS_DATA } from './data.js';

export class AnswerZone {
    constructor(scene, answerText, isCorrect, color, x, z) {
        this.scene = scene;
        this.answerText = answerText;
        this.isCorrect = isCorrect;
        this.color = color;
        this.group = new THREE.Group();
        this.group.position.set(x, 0, z);
        this.createZone();
        this.createTextSprite();
        this.createAura();
        this.scene.add(this.group);
        this.boundingBox = new THREE.Box3();
        this.updateBoundingBox();
    }

    createZone() {
        const platform = new THREE.Mesh(
            new THREE.CylinderGeometry(1.5, 1.5, 0.3, 32),
            new THREE.MeshStandardMaterial({color: 0x666666, metalness: 0.3, roughness: 0.7})
        );
        platform.position.y = 0.15;
        platform.castShadow = platform.receiveShadow = true;
        this.group.add(platform);
    }

    createTextSprite() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 256;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 80px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.answerText, 256, 128);
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(canvas), transparent: true}));
        sprite.scale.set(4, 2, 1);
        sprite.position.y = 2;
        this.group.add(sprite);
    }

    createAura() {
        const aura = new THREE.Mesh(
            new THREE.TorusGeometry(1.8, 0.15, 16, 32),
            new THREE.MeshStandardMaterial({
                color: this.color, emissive: this.color, emissiveIntensity: 0.8,
                transparent: true, opacity: 0.6, metalness: 0.5, roughness: 0.2
            })
        );
        aura.rotation.x = Math.PI / 2;
        aura.position.y = 0.3;
        this.group.add(aura);
        this.aura = aura;
        this.animateAura();
    }

    animateAura() {
        const animate = () => {
            if (!this.aura.parent) return;
            this.aura.rotation.z += 0.01;
            this.aura.position.y = 0.3 + Math.sin(Date.now() * 0.002) * 0.2;
            requestAnimationFrame(animate);
        };
        animate();
    }

    updateBoundingBox() {
        this.boundingBox.setFromObject(this.group);
    }
}

export class QuestionManager {
    constructor() {
        this.QUESTION_INTERVAL = 3.0;
        this.questions = QUESTIONS_DATA.questions;
        this.currentQuestionIndex = 0;
        this.questionTimer = 0.0;
        this.listeners = [];
        this.loaded = true;
        this.shuffle();
    }

    shuffle() {
        for (let i = this.questions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.questions[i], this.questions[j]] = [this.questions[j], this.questions[i]];
        }
    }

    update(delta) {
        if (!this.loaded || !this.questions.length) return;
        this.questionTimer += delta;
        if (this.questionTimer >= this.QUESTION_INTERVAL) {
            this.questionTimer = 0.0;
            this.emitNextQuestion();
        }
    }

    emitNextQuestion() {
        if (!this.questions.length) return;
        const question = this.questions[this.currentQuestionIndex];
        this.listeners.forEach(cb => cb(question));
        this.currentQuestionIndex = (this.currentQuestionIndex + 1) % this.questions.length;
        if (this.currentQuestionIndex === 0) this.shuffle();
    }

    onNewQuestion(callback) {
        this.listeners.push(callback);
    }

    reset() {
        this.questionTimer = 0.0;
        this.currentQuestionIndex = 0;
        this.shuffle();
    }
}
