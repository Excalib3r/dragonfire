import * as THREE from 'three'
import Stats from 'stats.js'
import { World } from './ECS'
import { RenderSystem } from '../systems/RenderSystem'
import { MovementSystem } from '../systems/MovementSystem'
import { ProjectileSystem } from '../systems/ProjectileSystem'
import { InputManager } from './InputManager'
import { PlayerSystem } from '../systems/PlayerSystem'
import { createLavaDragon } from '../entities/LavaDragon'

export class Game {
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    world: World
    stats: Stats
    clock: THREE.Clock
    input: InputManager

    constructor() {
        this.scene = new THREE.Scene()
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
        // Top-down view
        // Changed to look down -Z? No, Three.js is Y up often, but let's stick to simple
        // If Z is up (common in 2D), we'd look from +Z.
        // Let's assume standard 3D: Y is up, -Z is forward.
        // Top down means camera at +Y looking down to -Y? Or +Z looking at -Z?
        // Let's do Camera at (0, 0, 20) looking at (0, 0, 0). (Z-axis is depth/up in 2D feel)
        this.camera.position.set(0, 0, 20)
        this.camera.lookAt(0, 0, 0)

        this.renderer = new THREE.WebGLRenderer({ antialias: true })
        this.renderer.setSize(window.innerWidth, window.innerHeight)
        document.getElementById('app')!.appendChild(this.renderer.domElement)

        this.input = new InputManager()
        this.world = new World()

        // Create Player
        createLavaDragon(this.world, 0, 0)

        // Create Systems
        const projectileSystem = new ProjectileSystem(this.world, this.scene)
        this.world.addSystem(projectileSystem)
        this.world.addSystem(new PlayerSystem(this.world, this.input, projectileSystem))
        this.world.addSystem(new MovementSystem(this.world))
        this.world.addSystem(new RenderSystem(this.world, this.scene))

        this.clock = new THREE.Clock()

        this.stats = new Stats()
        document.body.appendChild(this.stats.dom)

        window.addEventListener('resize', this.onWindowResize.bind(this), false)
    }

    start() {
        this.renderer.setAnimationLoop(this.update.bind(this))
    }

    update() {
        const dt = this.clock.getDelta()

        this.stats.begin()
        this.world.update(dt)
        this.renderer.render(this.scene, this.camera)
        this.stats.end()
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight
        this.camera.updateProjectionMatrix()
        this.renderer.setSize(window.innerWidth, window.innerHeight)
    }
}
