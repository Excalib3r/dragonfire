import { System, World } from '../core/ECS'
import { Velocity, PlayerTag, Renderable } from '../components'
import { InputManager } from '../core/InputManager'
import * as THREE from 'three' // For MathUtils

import { ProjectileSystem } from './ProjectileSystem'

export class PlayerSystem extends System {
    private input: InputManager
    private projectileSystem: ProjectileSystem
    private speed = 15
    private friction = 5.0
    private acceleration = 40.0
    private maxTilt = 0.5 // Radians
    private lastFireTime = 0
    private fireRate = 0.15

    constructor(private world: World, input: InputManager, projectileSystem: ProjectileSystem) {
        super()
        this.input = input
        this.projectileSystem = projectileSystem
    }

    // @ts-ignore
    update(dt: number): void {
        const players = this.world.components.get((PlayerTag as any).typeId)
        const velocities = this.world.components.get((Velocity as any).typeId)
        const renderables = this.world.components.get((Renderable as any).typeId)

        if (!players || !velocities) return

        for (const [entity] of players) {
            const velocity = velocities.get(entity) as Velocity
            const renderable = renderables?.get(entity) as Renderable | undefined

            // Input handling
            const inputX = this.input.getAxisRaw('Horizontal')
            const inputY = this.input.getAxisRaw('Vertical')

            // Apply acceleration
            if (inputX !== 0) {
                velocity.x += inputX * this.acceleration * dt
            } else {
                // Friction / Decay
                velocity.x -= velocity.x * this.friction * dt
            }

            if (inputY !== 0) {
                velocity.y += inputY * this.acceleration * dt
            } else {
                velocity.y -= velocity.y * this.friction * dt
            }

            // Clamp velocity (Momentum limit)
            velocity.x = THREE.MathUtils.clamp(velocity.x, -this.speed, this.speed)
            velocity.y = THREE.MathUtils.clamp(velocity.y, -this.speed, this.speed)

            // Local accumulator for fire rate
            this.lastFireTime -= dt

            if (this.input.isKeyDown('Space') && this.lastFireTime <= 0) {
                this.projectileSystem.spawnProjectile(velocity.x * 0.1 + (renderable ? renderable.mesh.position.x : 0), (renderable ? renderable.mesh.position.y : 0) + 1, 0, 40)
                this.lastFireTime = this.fireRate
            }

            // Tilt effect
            if (renderable) {
                // Tilt based on X velocity
                if (renderable.mesh) {
                    // Creating a smooth roll effect. 
                    // We target a rotation based on current velocity.
                    const targetRotationZ = - (velocity.x / this.speed) * this.maxTilt

                    // Smoothly interpolate current rotation to target
                    renderable.mesh.rotation.z += (targetRotationZ - renderable.mesh.rotation.z) * 10 * dt

                    // Also slight pitch for forward/back movement
                    const targetRotationX = (velocity.y / this.speed) * (this.maxTilt * 0.5)
                    // Add implicit 90 deg rotation offset if the model was rotated in factory
                    // But our factory rotated Geometry, so mesh rotation is 0 base.
                    // Wait, factory: geometry.rotateX(Math.PI / 2). So mesh frame is standard.
                    // We can just set rotation.x

                    // Actually, if we rotate geometry, the mesh axes are still world aligned.
                    // So rotating mesh.rotation.x will tilt it relative to world.
                    renderable.mesh.rotation.x += (targetRotationX - renderable.mesh.rotation.x) * 10 * dt
                } // End if (renderable.mesh)
            }
        }
    }
}
