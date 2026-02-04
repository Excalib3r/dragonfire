import * as THREE from 'three'
import { World, Entity } from '../core/ECS'
import { Position, Velocity, Renderable, PlayerTag } from '../components'
import { LavaShader } from '../assets/shaders/LavaShader'

export const createLavaDragon = (world: World, x: number, y: number): Entity => {
    const entity = world.createEntity()

    // Use a simple geometry for now, maybe a group of meshes later
    const geometry = new THREE.ConeGeometry(1, 4, 8)
    geometry.rotateX(Math.PI / 2) // Point upwards (which is forward in top-down z-up usually, or -z)

    // Clone uniforms so each dragon has its own independent state if needed (though time is global usually)
    const uniforms = THREE.UniformsUtils.clone(LavaShader.uniforms)

    const material = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: LavaShader.vertexShader,
        fragmentShader: LavaShader.fragmentShader,
    })
    // const material = new THREE.MeshBasicMaterial({ color: 0xff0000, wireframe: true })

    // We need to update time uniform in a system or loop
    const mesh = new THREE.Mesh(geometry, material)

    // Create a child mesh for wings to test hierarchy
    const wingGeo = new THREE.BoxGeometry(4, 0.2, 1)
    const wingMesh = new THREE.Mesh(wingGeo, material)
    wingMesh.position.set(0, 0, 0)
    mesh.add(wingMesh)

    world.addComponent(entity, new Position(x, y, 0))
    world.addComponent(entity, new Velocity(0, 0, 0))
    world.addComponent(entity, new Renderable(mesh))
    world.addComponent(entity, new PlayerTag()) // Mark as player for now

    // Add a custom component to track the uniform helper if we want a system to update it
    // For simplicity, we'll extend Renderable or made a ShaderAnimated component
    // keeping it simple: we'll access material in RenderSystem or a specialized shader system

    return entity
}
