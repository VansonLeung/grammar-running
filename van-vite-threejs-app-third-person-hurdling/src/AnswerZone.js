import * as THREE from 'three';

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

        // Bounding box for collision detection
        this.boundingBox = new THREE.Box3();
        this.updateBoundingBox();
    }

    createZone() {
        // Platform/base
        const platformGeometry = new THREE.CylinderGeometry(1.5, 1.5, 0.3, 32);
        const platformMaterial = new THREE.MeshStandardMaterial({
            color: 0x666666,
            metalness: 0.3,
            roughness: 0.7
        });
        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.position.y = 0.15;
        platform.castShadow = true;
        platform.receiveShadow = true;
        this.group.add(platform);
    }

    createTextSprite() {
        // Create canvas for text
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 256;

        // Draw text
        context.fillStyle = '#ffffff';
        context.font = 'bold 80px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(this.answerText, 256, 128);

        // Create texture from canvas
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({
            map: texture,
            transparent: true
        });

        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(4, 2, 1);
        sprite.position.y = 2;
        this.group.add(sprite);
    }

    createAura() {
        // Glowing aura ring
        const auraGeometry = new THREE.TorusGeometry(1.8, 0.15, 16, 32);
        const auraMaterial = new THREE.MeshStandardMaterial({
            color: this.color,
            emissive: this.color,
            emissiveIntensity: 0.8,
            transparent: true,
            opacity: 0.6,
            metalness: 0.5,
            roughness: 0.2
        });

        const aura = new THREE.Mesh(auraGeometry, auraMaterial);
        aura.rotation.x = Math.PI / 2;
        aura.position.y = 0.3;
        this.group.add(aura);

        // Animate aura
        this.aura = aura;
        this.animateAura();
    }

    animateAura() {
        const animate = () => {
            if (!this.aura.parent) return; // Stop if removed from scene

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
