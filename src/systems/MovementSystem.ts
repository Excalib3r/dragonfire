import { System, World } from '../core/ECS'
import { Position, Velocity } from '../components'

export class MovementSystem extends System {
    constructor(private world: World) {
        super()
    }

    update(dt: number): void {
        const velocities = this.world.components.get((Velocity as any).typeId)
        const positions = this.world.components.get((Position as any).typeId)

        if (!velocities || !positions) return

        for (const [entity, velocityComponent] of velocities) {
            const positionComponent = positions.get(entity) as Position | undefined
            const velocity = velocityComponent as Velocity

            if (positionComponent) {
                positionComponent.x += velocity.x * dt
                positionComponent.y += velocity.y * dt
                positionComponent.z += velocity.z * dt
            }
        }
    }
}
