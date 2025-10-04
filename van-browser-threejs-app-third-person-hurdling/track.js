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
        for (let i = 0; i < this.SEGMENTS_AHEAD + this.SEGMENTS_BEHIND; i++) this.spawnSegment();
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
        const trackMat = new THREE.MeshStandardMaterial({color: 0xc44539, roughness: 0.9});
        const track = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, this.SEGMENT_LENGTH), trackMat);
        track.position.y = -0.1;
        track.receiveShadow = track.castShadow = true;
        group.add(track);

        const lineMat = new THREE.MeshStandardMaterial({color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.1, roughness: 0.8});
        [-6, -2, 2, 6].forEach(x => {
            const line = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, this.SEGMENT_LENGTH), lineMat);
            line.position.set(x, 0.025, 0);
            group.add(line);
        });

        const grassMat = new THREE.MeshStandardMaterial({color: 0x2d5016, roughness: 1.0});
        [-1, 1].forEach(side => {
            const grass = new THREE.Mesh(new THREE.BoxGeometry(6, 0.15, this.SEGMENT_LENGTH), grassMat);
            grass.position.set(side * 9, -0.075, 0);
            grass.receiveShadow = true;
            group.add(grass);
        });

        return group;
    }

    update(playerZPosition) {
        while (this.activeSegments.length > 0) {
            const first = this.activeSegments[0];
            if (Math.abs(first.position.z - playerZPosition) > this.SEGMENT_LENGTH * this.SEGMENTS_BEHIND) {
                this.activeSegments.shift();
                this.scene.remove(first);
            } else break;
        }
        while (this.activeSegments.length < this.SEGMENTS_AHEAD + this.SEGMENTS_BEHIND) this.spawnSegment();
    }

    reset() {
        this.activeSegments.forEach(s => this.scene.remove(s));
        this.activeSegments = [];
        this.nextSegmentPosition = 0.0;
        this.initialize();
    }
}
