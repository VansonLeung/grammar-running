import * as THREE from 'three';

export class RunnerModel {
    constructor() {
        this.group = new THREE.Group();
        // Create inner group for visual animation (bobbing, etc)
        this.visualGroup = new THREE.Group();
        this.group.add(this.visualGroup);
        this.animationTime = 0;
        this.createRunner();
    }

    createRunner() {
        // Body parts materials
        const skinMaterial = new THREE.MeshStandardMaterial({
            color: 0xffdbac,
            metalness: 0.1,
            roughness: 0.8
        });

        const shirtMaterial = new THREE.MeshStandardMaterial({
            color: 0x2255ff,
            metalness: 0.0,
            roughness: 0.9
        });

        const shortsMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            metalness: 0.0,
            roughness: 0.9
        });

        const shoeMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 0.1,
            roughness: 0.7
        });

        // Head
        const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
        this.head = new THREE.Mesh(headGeometry, skinMaterial);
        this.head.position.set(0, 1.4, 0);
        this.head.castShadow = true;
        this.visualGroup.add(this.head);

        // Torso
        const torsoGeometry = new THREE.CapsuleGeometry(0.25, 0.6, 8, 16);
        this.torso = new THREE.Mesh(torsoGeometry, shirtMaterial);
        this.torso.position.set(0, 0.8, 0);
        this.torso.castShadow = true;
        this.visualGroup.add(this.torso);

        // Upper arms (shoulders)
        this.leftUpperArm = this.createLimb(0.08, 0.35, skinMaterial);
        this.leftUpperArm.position.set(-0.35, 1.0, 0);
        this.visualGroup.add(this.leftUpperArm);

        this.rightUpperArm = this.createLimb(0.08, 0.35, skinMaterial);
        this.rightUpperArm.position.set(0.35, 1.0, 0);
        this.visualGroup.add(this.rightUpperArm);

        // Lower arms (forearms)
        this.leftLowerArm = this.createLimb(0.07, 0.3, skinMaterial);
        this.rightLowerArm = this.createLimb(0.07, 0.3, skinMaterial);

        // Upper legs (thighs)
        this.leftUpperLeg = this.createLimb(0.12, 0.45, shortsMaterial);
        this.leftUpperLeg.position.set(-0.15, 0.25, 0);
        this.visualGroup.add(this.leftUpperLeg);

        this.rightUpperLeg = this.createLimb(0.12, 0.45, shortsMaterial);
        this.rightUpperLeg.position.set(0.15, 0.25, 0);
        this.visualGroup.add(this.rightUpperLeg);

        // Lower legs (shins)
        this.leftLowerLeg = this.createLimb(0.1, 0.4, skinMaterial);
        this.rightLowerLeg = this.createLimb(0.1, 0.4, skinMaterial);

        // Feet
        const footGeometry = new THREE.BoxGeometry(0.12, 0.1, 0.25);
        this.leftFoot = new THREE.Mesh(footGeometry, shoeMaterial);
        this.leftFoot.castShadow = true;
        this.rightFoot = new THREE.Mesh(footGeometry, shoeMaterial);
        this.rightFoot.castShadow = true;
    }

    createLimb(radius, length, material) {
        const geometry = new THREE.CapsuleGeometry(radius, length, 8, 16);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        return mesh;
    }

    update(delta) {
        // Running animation
        this.animationTime += delta * 8; // Speed of animation

        const legSwing = Math.sin(this.animationTime) * 0.6;
        const armSwing = Math.sin(this.animationTime) * 0.5;

        // Leg animation - running motion
        this.leftUpperLeg.rotation.x = legSwing;
        this.rightUpperLeg.rotation.x = -legSwing;

        // Slight body lean forward when running
        this.torso.rotation.x = 0.1;

        // Arm swing (opposite to legs)
        this.leftUpperArm.rotation.x = -armSwing + 0.5;
        this.rightUpperArm.rotation.x = armSwing + 0.5;

        // Add slight up-down bobbing motion to visual group only (not parent)
        const bobbing = Math.abs(Math.sin(this.animationTime * 2)) * 0.05;
        this.visualGroup.position.y = bobbing;
    }

    getMesh() {
        return this.group;
    }
}
