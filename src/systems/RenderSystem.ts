import { System, World } from '../core/ECS'
import { Position, Renderable } from '../components'
import * as THREE from 'three'

export class RenderSystem extends System {
    constructor(private world: World, private scene: THREE.Scene) {
        super()
    }

    // @ts-ignore
    update(dt: number): void {
        const renderables = this.world.components.get((Renderable as any).typeId)
        const positions = this.world.components.get((Position as any).typeId)

        if (!renderables || !positions) return

        for (const [entity, renderableComponent] of renderables) {
            const positionComponent = positions.get(entity) as Position | undefined
            const renderable = renderableComponent as Renderable

            if (positionComponent) {
                renderable.mesh.position.set(positionComponent.x, positionComponent.y, positionComponent.z)
            }

            // Ensure mesh is in the scene
            if (renderable.mesh.parent !== this.scene) {
                this.scene.add(renderable.mesh)
            }
        }
    }
}
