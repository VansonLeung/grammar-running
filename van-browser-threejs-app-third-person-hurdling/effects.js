import * as THREE from 'three';

export class ParticleEffects {
    constructor(scene) {
        this.scene = scene;
    }

    spawnCorrectEffect(position) {
        this.spawnParticles(position, 50, 0x00ff00, true);
    }

    spawnWrongEffect(position) {
        this.spawnParticles(position, 40, 0xff0000, false);
    }

    spawnParticles(position, count, color, upward) {
        const particles = [];
        const geom = upward ? new THREE.SphereGeometry(0.1, 8, 8) : new THREE.BoxGeometry(0.3, 0.05, 0.05);

        for (let i = 0; i < count; i++) {
            const particle = upward ?
                new THREE.Mesh(geom, new THREE.MeshBasicMaterial({color, transparent: true})) :
                new THREE.Group();

            if (!upward) {
                const mat = new THREE.MeshBasicMaterial({color, transparent: true});
                const p1 = new THREE.Mesh(geom, mat.clone());
                const p2 = new THREE.Mesh(geom, mat.clone());
                p1.rotation.z = Math.PI / 4;
                p2.rotation.z = -Math.PI / 4;
                particle.add(p1, p2);
            }

            particle.position.set(position.x, position.y + 1, position.z);
            particle.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 5,
                upward ? Math.random() * 5 + 2 : Math.random() * 2 - 1,
                (Math.random() - 0.5) * 5
            );
            particle.userData.lifetime = 2.0;
            particle.userData.age = 0;
            this.scene.add(particle);
            particles.push(particle);
        }

        this.animateParticles(particles);
    }

    animateParticles(particles) {
        const animate = () => {
            let active = 0;
            particles.forEach(p => {
                if (!p.userData || p.userData.age >= p.userData.lifetime) return;
                p.userData.age += 0.016;
                p.position.add(p.userData.velocity.clone().multiplyScalar(0.016));
                p.userData.velocity.y -= 9.8 * 0.016;
                const opacity = 1.0 - p.userData.age / p.userData.lifetime;
                if (p.material) p.material.opacity = opacity;
                else p.children.forEach(c => c.material && (c.material.opacity = opacity));
                active++;
            });
            if (active > 0) requestAnimationFrame(animate);
            else particles.forEach(p => {
                this.scene.remove(p);
                if (p.geometry) p.geometry.dispose();
                if (p.material) p.material.dispose();
                p.children?.forEach(c => {
                    if (c.geometry) c.geometry.dispose();
                    if (c.material) c.material.dispose();
                });
            });
        };
        animate();
    }
}
