import * as THREE from 'three';
import { RunnerModel } from './RunnerModel.js';

export class Player {
    constructor(scene) {
        this.scene = scene;
        this.SPEED = 15.0;
        this.LANE_WIDTH = 4.0;
        this.LANE_SWITCH_SPEED = 10.0;

        this.currentLane = 1; // 0=left, 1=center, 2=right
        this.targetX = 0.0;
        this.canSwitchLane = true;
        this.velocity = new THREE.Vector3(0, 0, -this.SPEED);

        this.createMesh();
        this.setupInput();
        this.createDetector();
    }

    createMesh() {
        // Create 3D runner model
        this.runnerModel = new RunnerModel();
        this.mesh = this.runnerModel.getMesh();
        this.mesh.position.set(0, 0, 0);
        this.scene.add(this.mesh);
    }

    createDetector() {
        // Create a trigger box for answer zone detection
        const detectorGeometry = new THREE.BoxGeometry(1.5, 3, 2);
        const detectorMaterial = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 0.0,
            wireframe: true
        });
        this.detector = new THREE.Mesh(detectorGeometry, detectorMaterial);
        this.detector.position.copy(this.mesh.position);
        this.detector.userData.isPlayerDetector = true;
        this.scene.add(this.detector);

        // Create bounding box for collision detection
        this.detectorBox = new THREE.Box3();
    }

    setupInput() {
        this.keys = {};
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.handleInput();
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    handleInput() {
        if (!this.canSwitchLane) return;

        if ((this.keys['a'] || this.keys['arrowleft']) && this.currentLane > 0) {
            this.currentLane -= 1;
            this.canSwitchLane = false;
            setTimeout(() => { this.canSwitchLane = true; }, 300);
        } else if ((this.keys['d'] || this.keys['arrowright']) && this.currentLane < 2) {
            this.currentLane += 1;
            this.canSwitchLane = false;
            setTimeout(() => { this.canSwitchLane = true; }, 300);
        }
    }

    update(delta) {
        // Constant forward movement
        this.mesh.position.z += this.velocity.z * delta;

        // Calculate target X position based on lane
        this.targetX = (this.currentLane - 1) * this.LANE_WIDTH;

        // Smooth lane switching
        this.mesh.position.x = THREE.MathUtils.lerp(
            this.mesh.position.x,
            this.targetX,
            this.LANE_SWITCH_SPEED * delta
        );

        // Update detector position
        this.detector.position.copy(this.mesh.position);

        // Update bounding box
        this.detectorBox.setFromObject(this.detector);

        // Update running animation
        this.runnerModel.update(delta);
    }

    reset() {
        this.currentLane = 1;
        this.mesh.position.set(0, 0, 0);
        this.detector.position.copy(this.mesh.position);
    }
}
