import * as THREE from 'three';

export class CameraController {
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
        if (!this.player || !this.player.mesh) return;

        // Calculate target position behind and above the player
        const targetPosition = new THREE.Vector3();
        targetPosition.copy(this.player.mesh.position);
        targetPosition.add(this.offset);

        // Smooth follow with lerp
        this.camera.position.lerp(targetPosition, this.followSpeed * delta);

        // Look at position slightly ahead of player
        const lookAtPosition = new THREE.Vector3();
        lookAtPosition.copy(this.player.mesh.position);
        lookAtPosition.y += 1.5; // Look at player's upper body
        lookAtPosition.z -= 5; // Look slightly ahead

        this.camera.lookAt(lookAtPosition);
    }
}
