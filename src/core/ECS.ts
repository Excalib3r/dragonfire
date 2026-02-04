export type Entity = number


let globalComponentId = 0

export abstract class Component {
    // Use a Map to store IDs for each class constructor to ensure uniqueness
    // eslint-disable-next-line @typescript-eslint/ban-types
    static componentIds = new Map<Function, number>()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    static get typeId(): number {
        if (!this.componentIds.has(this)) {
            const id = globalComponentId++
            this.componentIds.set(this, id)
            console.log(`Initialized Component ID for ${this.name}: ${id}`)
        }
        return this.componentIds.get(this)!
    }
}

export abstract class System {
    abstract update(dt: number): void
}

export class World {
    private nextEntityId = 0
    entities: Entity[] = []
    components: Map<number, Map<Entity, Component>> = new Map()
    systems: System[] = []
    entitiesToDestroy: Entity[] = []

    createEntity(): Entity {
        const entity = this.nextEntityId++
        this.entities.push(entity)
        return entity
    }

    addComponent<T extends Component>(entity: Entity, component: T): T {
        const componentTypeId = (component.constructor as typeof Component).typeId
        if (!this.components.has(componentTypeId)) {
            this.components.set(componentTypeId, new Map())
        }
        this.components.get(componentTypeId)!.set(entity, component)
        return component
    }

    getComponent<T extends Component>(entity: Entity, componentClass: { new(...args: any[]): T } & typeof Component): T | undefined {
        const componentTypeId = componentClass.typeId
        return this.components.get(componentTypeId)?.get(entity) as T | undefined
    }

    removeComponent<T extends Component>(entity: Entity, componentClass: { new(...args: any[]): T } & typeof Component): void {
        const componentTypeId = componentClass.typeId
        this.components.get(componentTypeId)?.delete(entity)
    }

    addSystem(system: System) {
        this.systems.push(system)
    }

    update(dt: number) {
        for (const system of this.systems) {
            system.update(dt)
        }
        this.cleanup()
    }

    destroyEntity(entity: Entity) {
        this.entitiesToDestroy.push(entity)
    }

    private cleanup() {
        while (this.entitiesToDestroy.length > 0) {
            const entity = this.entitiesToDestroy.pop()!
            this.entities = this.entities.filter(e => e !== entity)
            for (const componentMap of this.components.values()) {
                componentMap.delete(entity)
            }
        }
    }
}
