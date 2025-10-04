import * as THREE from 'three';
import { Player } from './player.js';
import { TrackManager } from './track.js';
import { GameManager } from './gamemanager.js';
import { UIManager } from './ui.js';

class CameraController {
    constructor(camera, player) {
        this.camera = camera;
        this.player = player;
        this.followSpeed = 5.0;
        this.offset = new THREE.Vector3(0, 5, 8);
        this.initialPosition = new THREE.Vector3(0, 5, 8);
        this.initialLookAt = new THREE.Vector3(0, 0, 0);
        this.reset();
    }

    reset() {
        this.camera.position.copy(this.initialPosition);
        this.camera.lookAt(this.initialLookAt);
    }

    update(delta) {
        if (!this.player?.mesh) return;
        const targetPos = this.player.mesh.position.clone().add(this.offset);
        this.camera.position.lerp(targetPos, this.followSpeed * delta);
        const lookAt = this.player.mesh.position.clone();
        lookAt.y += 1.5;
        lookAt.z -= 5;
        this.camera.lookAt(lookAt);
    }
}

class Game {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({antialias: true});
        this.setupRenderer();
        this.setupLighting();
        this.player = new Player(this.scene);
        this.trackManager = new TrackManager(this.scene);
        this.cameraController = new CameraController(this.camera, this.player);
        this.gameManager = new GameManager(this.scene, this.player, this.trackManager, this.cameraController);
        this.uiManager = new UIManager(this.gameManager);
        this.clock = new THREE.Clock();
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
        this.animate();
    }

    setupRenderer() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
    }

    setupLighting() {
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(5, 10, 5);
        dirLight.castShadow = true;
        dirLight.shadow.camera.left = dirLight.shadow.camera.bottom = -20;
        dirLight.shadow.camera.right = dirLight.shadow.camera.top = 20;
        dirLight.shadow.mapSize.width = dirLight.shadow.mapSize.height = 2048;
        this.scene.add(dirLight);
        this.scene.fog = new THREE.Fog(0x87ceeb, 20, 80);
        this.scene.background = new THREE.Color(0x87ceeb);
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

new Game();
