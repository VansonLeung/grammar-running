import * as THREE from 'three';

export class ParticleEffects {
    constructor(scene) {
        this.scene = scene;
    }

    spawnCorrectEffect(position) {
        const particleCount = 50;
        const particles = [];

        // Create individual particle meshes
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ff00,
            transparent: true,
            opacity: 1.0
        });

        for (let i = 0; i < particleCount; i++) {
            const particle = new THREE.Mesh(geometry, material.clone());

            // Position at effect location
            particle.position.set(
                position.x,
                position.y + 1,
                position.z
            );

            // Random velocity
            particle.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 5,
                Math.random() * 5 + 2,
                (Math.random() - 0.5) * 5
            );

            particle.userData.lifetime = 2.0;
            particle.userData.age = 0;

            this.scene.add(particle);
            particles.push(particle);
        }

        // Animate particles
        this.animateParticles(particles);
    }

    spawnWrongEffect(position) {
        const particleCount = 40;
        const particles = [];

        // Create individual particle meshes with X shapes
        const geometry = new THREE.BoxGeometry(0.3, 0.05, 0.05);
        const material = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 1.0
        });

        for (let i = 0; i < particleCount; i++) {
            // Create X shape with two boxes
            const group = new THREE.Group();

            const part1 = new THREE.Mesh(geometry, material.clone());
            part1.rotation.z = Math.PI / 4;
            group.add(part1);

            const part2 = new THREE.Mesh(geometry, material.clone());
            part2.rotation.z = -Math.PI / 4;
            group.add(part2);

            // Position at effect location
            group.position.set(
                position.x,
                position.y + 1,
                position.z
            );

            // Random velocity (more downward for wrong effect)
            group.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 4,
                Math.random() * 2 - 1,
                (Math.random() - 0.5) * 4
            );

            group.userData.lifetime = 2.0;
            group.userData.age = 0;

            this.scene.add(group);
            particles.push(group);
        }

        // Animate particles
        this.animateParticles(particles);
    }

    animateParticles(particles) {
        const animate = () => {
            let activeParticles = 0;

            particles.forEach(particle => {
                if (!particle.userData || particle.userData.age >= particle.userData.lifetime) {
                    return;
                }

                const delta = 0.016; // ~60fps
                particle.userData.age += delta;

                // Update position
                particle.position.x += particle.userData.velocity.x * delta;
                particle.position.y += particle.userData.velocity.y * delta;
                particle.position.z += particle.userData.velocity.z * delta;

                // Apply gravity
                particle.userData.velocity.y -= 9.8 * delta;

                // Fade out
                const lifeRatio = particle.userData.age / particle.userData.lifetime;
                const opacity = 1.0 - lifeRatio;

                // Update opacity for all materials
                if (particle.material) {
                    particle.material.opacity = opacity;
                } else if (particle.children) {
                    particle.children.forEach(child => {
                        if (child.material) {
                            child.material.opacity = opacity;
                        }
                    });
                }

                activeParticles++;
            });

            if (activeParticles > 0) {
                requestAnimationFrame(animate);
            } else {
                // Cleanup
                particles.forEach(particle => {
                    this.scene.remove(particle);
                    if (particle.geometry) particle.geometry.dispose();
                    if (particle.material) particle.material.dispose();
                    if (particle.children) {
                        particle.children.forEach(child => {
                            if (child.geometry) child.geometry.dispose();
                            if (child.material) child.material.dispose();
                        });
                    }
                });
            }
        };

        animate();
    }
}
