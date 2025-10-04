import * as THREE from 'three';

export class TrackManager {
    constructor(scene) {
        this.scene = scene;
        this.SEGMENT_LENGTH = 20.0;
        this.SEGMENTS_AHEAD = 5;
        this.SEGMENTS_BEHIND = 2;

        this.activeSegments = [];
        this.nextSegmentPosition = 0.0;

        this.initialize();
    }

    initialize() {
        // Spawn initial segments
        for (let i = 0; i < this.SEGMENTS_AHEAD + this.SEGMENTS_BEHIND; i++) {
            this.spawnSegment();
        }
    }

    spawnSegment() {
        const segment = this.createTrackSegment();
        segment.position.set(0, 0, -this.nextSegmentPosition);
        this.scene.add(segment);
        this.activeSegments.push(segment);
        this.nextSegmentPosition += this.SEGMENT_LENGTH;
    }

    createTrackSegment() {
        const group = new THREE.Group();

        // Athletic track surface - reddish/orange rubber material (3 lanes wide)
        const trackGeometry = new THREE.BoxGeometry(12, 0.2, this.SEGMENT_LENGTH);
        const trackMaterial = new THREE.MeshStandardMaterial({
            color: 0xc44539, // Athletic track red/orange
            metalness: 0.0,
            roughness: 0.9
        });
        const trackMesh = new THREE.Mesh(trackGeometry, trackMaterial);
        trackMesh.position.y = -0.1;
        trackMesh.receiveShadow = true;
        trackMesh.castShadow = true;
        group.add(trackMesh);

        // 4 white lane lines (to create 3 lanes)
        // Lane positions: -6, -2, +2, +6 (evenly spaced to create 3 equal lanes of 4 units each)
        const lineMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0.1,
            metalness: 0.0,
            roughness: 0.8
        });

        const lanePositions = [-6, -2, 2, 6];
        for (let x of lanePositions) {
            const lineGeometry = new THREE.BoxGeometry(0.1, 0.05, this.SEGMENT_LENGTH);
            const line = new THREE.Mesh(lineGeometry, lineMaterial);
            line.position.set(x, 0.025, 0);
            group.add(line);
        }

        // Green field/grass on the sides
        const grassMaterial = new THREE.MeshStandardMaterial({
            color: 0x2d5016,
            metalness: 0.0,
            roughness: 1.0
        });

        for (let side of [-1, 1]) {
            const grassGeometry = new THREE.BoxGeometry(6, 0.15, this.SEGMENT_LENGTH);
            const grass = new THREE.Mesh(grassGeometry, grassMaterial);
            grass.position.set(side * 9, -0.075, 0);
            grass.receiveShadow = true;
            group.add(grass);
        }

        return group;
    }

    update(playerZPosition) {
        // Remove segments that are too far behind
        while (this.activeSegments.length > 0) {
            const firstSegment = this.activeSegments[0];
            if (Math.abs(firstSegment.position.z - playerZPosition) > this.SEGMENT_LENGTH * this.SEGMENTS_BEHIND) {
                this.activeSegments.shift();
                this.scene.remove(firstSegment);
            } else {
                break;
            }
        }

        // Add segments ahead if needed
        while (this.activeSegments.length < this.SEGMENTS_AHEAD + this.SEGMENTS_BEHIND) {
            this.spawnSegment();
        }
    }

    reset() {
        // Remove all active segments
        this.activeSegments.forEach(segment => {
            this.scene.remove(segment);
        });
        this.activeSegments = [];
        this.nextSegmentPosition = 0.0;

        // Reinitialize track
        this.initialize();
    }
}
