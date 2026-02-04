import * as THREE from 'three'
import { System, World, Entity } from '../core/ECS'
import { Position, Velocity, Renderable, Projectile } from '../components'

export class ProjectileSystem extends System {
    private poolSize = 100
    private pool: Entity[] = []

    private bounds = { x: 20, y: 20 }

    constructor(private world: World, private scene: THREE.Scene) {
        super()
        this.initializePool()
    }

    private initializePool() {
        const geometry = new THREE.SphereGeometry(0.2)
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 })

        for (let i = 0; i < this.poolSize; i++) {
            const entity = this.world.createEntity()
            const mesh = new THREE.Mesh(geometry, material)
            mesh.visible = false
            this.scene.add(mesh)

            this.world.addComponent(entity, new Position(0, 0, 0))
            this.world.addComponent(entity, new Velocity(0, 0, 0))
            this.world.addComponent(entity, new Renderable(mesh))
            this.world.addComponent(entity, new Projectile(10, 'player', false))

            this.pool.push(entity)
        }
    }

    spawnProjectile(x: number, y: number, vx: number, vy: number) {
        // Find first inactive projectile
        // @ts-ignore
        const projectiles = this.world.components.get((Projectile as any).typeId)
        if (!projectiles) return

        for (const entity of this.pool) {
            const projectile = projectiles.get(entity) as Projectile
            if (!projectile.active) {
                projectile.active = true

                // Allow generic access to components for update
                const pos = this.world.getComponent(entity, Position)
                const vel = this.world.getComponent(entity, Velocity)
                const rend = this.world.getComponent<Renderable>(entity, Renderable as any)

                if (pos && vel && rend) {
                    pos.x = x
                    pos.y = y
                    vel.x = vx
                    vel.y = vy
                    rend.mesh.visible = true
                }
                return
            }
        }
        // console.log('Projectile pool exhausted') 
    }

    // @ts-ignore
    update(dt: number): void {
        // @ts-ignore
        const projectiles = this.world.components.get((Projectile as any).typeId)
        const positions = this.world.components.get((Position as any).typeId)
        const renderables = this.world.components.get((Renderable as any).typeId)

        if (!projectiles || !positions) return

        for (const [entity, projectileComp] of projectiles) {
            const projectile = projectileComp as Projectile
            if (!projectile.active) continue

            const pos = positions.get(entity) as Position

            // Deactivate if out of bounds
            if (Math.abs(pos.y) > this.bounds.y || Math.abs(pos.x) > this.bounds.x) {
                projectile.active = false
                if (renderables) {
                    const rend = renderables.get(entity) as Renderable
                    if (rend) rend.mesh.visible = false
                }
            }
        }
    }
}
