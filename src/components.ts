import { Component } from './core/ECS'
import * as THREE from 'three'

export class Position extends Component {
    constructor(public x: number = 0, public y: number = 0, public z: number = 0) {
        super()
    }
}

export class Velocity extends Component {
    constructor(public x: number = 0, public y: number = 0, public z: number = 0) {
        super()
    }
}

export class Renderable extends Component {
    constructor(public mesh: THREE.Mesh) {
        super()
    }
}

export class PlayerTag extends Component { }

export class Projectile extends Component {
    constructor(public damage: number = 10, public owner: 'player' | 'enemy' = 'player', public active: boolean = false) {
        super()
    }
}
