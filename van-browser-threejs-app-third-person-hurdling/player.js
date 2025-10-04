import * as THREE from 'three';

class RunnerModel {
    constructor() {
        this.group = new THREE.Group();
        this.visualGroup = new THREE.Group();
        this.group.add(this.visualGroup);
        this.animationTime = 0;
        this.createRunner();
    }

    createLimb(r, l, m) {
        const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 16), m);
        mesh.castShadow = true;
        return mesh;
    }

    createRunner() {
        const skin = new THREE.MeshStandardMaterial({color: 0xffdbac, metalness: 0.1, roughness: 0.8});
        const shirt = new THREE.MeshStandardMaterial({color: 0x2255ff, roughness: 0.9});
        const shorts = new THREE.MeshStandardMaterial({color: 0x333333, roughness: 0.9});

        this.head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), skin);
        this.head.position.set(0, 1.4, 0);
        this.head.castShadow = true;

        this.torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.6, 8, 16), shirt);
        this.torso.position.set(0, 0.8, 0);
        this.torso.castShadow = true;

        this.leftUpperArm = this.createLimb(0.08, 0.35, skin);
        this.leftUpperArm.position.set(-0.35, 1.0, 0);
        this.rightUpperArm = this.createLimb(0.08, 0.35, skin);
        this.rightUpperArm.position.set(0.35, 1.0, 0);

        this.leftUpperLeg = this.createLimb(0.12, 0.45, shorts);
        this.leftUpperLeg.position.set(-0.15, 0.25, 0);
        this.rightUpperLeg = this.createLimb(0.12, 0.45, shorts);
        this.rightUpperLeg.position.set(0.15, 0.25, 0);

        this.visualGroup.add(this.head, this.torso, this.leftUpperArm, this.rightUpperArm, this.leftUpperLeg, this.rightUpperLeg);
    }

    update(delta) {
        this.animationTime += delta * 8;
        const legSwing = Math.sin(this.animationTime) * 0.6;
        const armSwing = Math.sin(this.animationTime) * 0.5;
        this.leftUpperLeg.rotation.x = legSwing;
        this.rightUpperLeg.rotation.x = -legSwing;
        this.torso.rotation.x = 0.1;
        this.leftUpperArm.rotation.x = -armSwing + 0.5;
        this.rightUpperArm.rotation.x = armSwing + 0.5;
        this.visualGroup.position.y = Math.abs(Math.sin(this.animationTime * 2)) * 0.05;
    }

    getMesh() { return this.group; }
}

export class Player {
    constructor(scene) {
        this.scene = scene;
        this.SPEED = 15.0;
        this.LANE_WIDTH = 4.0;
        this.LANE_SWITCH_SPEED = 10.0;
        this.currentLane = 1;
        this.targetX = 0.0;
        this.canSwitchLane = true;
        this.velocity = new THREE.Vector3(0, 0, -this.SPEED);
        this.createMesh();
        this.setupInput();
        this.createDetector();
    }

    createMesh() {
        this.runnerModel = new RunnerModel();
        this.mesh = this.runnerModel.getMesh();
        this.mesh.position.set(0, 0, 0);
        this.scene.add(this.mesh);
    }

    createDetector() {
        const mat = new THREE.MeshBasicMaterial({color: 0xff0000, transparent: true, opacity: 0.0, wireframe: true});
        this.detector = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3, 2), mat);
        this.detector.position.copy(this.mesh.position);
        this.scene.add(this.detector);
        this.detectorBox = new THREE.Box3();
    }

    setupInput() {
        this.keys = {};
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.handleInput();
        });
        window.addEventListener('keyup', (e) => this.keys[e.key.toLowerCase()] = false);
    }

    handleInput() {
        if (!this.canSwitchLane) return;
        if ((this.keys['a'] || this.keys['arrowleft']) && this.currentLane > 0) {
            this.currentLane--;
            this.canSwitchLane = false;
            setTimeout(() => this.canSwitchLane = true, 300);
        } else if ((this.keys['d'] || this.keys['arrowright']) && this.currentLane < 2) {
            this.currentLane++;
            this.canSwitchLane = false;
            setTimeout(() => this.canSwitchLane = true, 300);
        }
    }

    update(delta) {
        this.mesh.position.z += this.velocity.z * delta;
        this.targetX = (this.currentLane - 1) * this.LANE_WIDTH;
        this.mesh.position.x = THREE.MathUtils.lerp(this.mesh.position.x, this.targetX, this.LANE_SWITCH_SPEED * delta);
        this.detector.position.copy(this.mesh.position);
        this.detectorBox.setFromObject(this.detector);
        this.runnerModel.update(delta);
    }

    reset() {
        this.currentLane = 1;
        this.mesh.position.set(0, 0, 0);
        this.detector.position.copy(this.mesh.position);
    }
}
