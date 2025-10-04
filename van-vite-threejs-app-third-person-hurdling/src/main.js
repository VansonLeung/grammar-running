import * as THREE from 'three';
import { Player } from './Player.js';
import { TrackManager } from './TrackManager.js';
import { GameManager } from './GameManager.js';
import { CameraController } from './CameraController.js';
import { UIManager } from './UIManager.js';

class Game {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });

        this.setupRenderer();
        this.setupLighting();

        // Initialize game systems
        this.player = new Player(this.scene);
        this.trackManager = new TrackManager(this.scene);
        this.cameraController = new CameraController(this.camera, this.player);
        this.gameManager = new GameManager(this.scene, this.player, this.trackManager, this.cameraController);
        this.uiManager = new UIManager(this.gameManager);

        this.clock = new THREE.Clock();

        this.setupEventListeners();
        this.animate();
    }

    setupRenderer() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        // Directional light (sun)
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(5, 10, 5);
        dirLight.castShadow = true;
        dirLight.shadow.camera.left = -20;
        dirLight.shadow.camera.right = 20;
        dirLight.shadow.camera.top = 20;
        dirLight.shadow.camera.bottom = -20;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        this.scene.add(dirLight);

        // Fog for depth
        this.scene.fog = new THREE.Fog(0x87ceeb, 20, 80);
        this.scene.background = new THREE.Color(0x87ceeb);
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        let delta = this.clock.getDelta();

        // Clamp delta to prevent huge jumps when tab becomes inactive
        delta = Math.min(delta, 0.1);

        // Always update track visibility even when paused
        this.trackManager.update(this.player.mesh.position.z);

        if (!this.gameManager.isGameOver && !this.gameManager.isPaused) {
            this.player.update(delta);
            this.gameManager.update(delta);
            this.cameraController.update(delta);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Start the game
new Game();
