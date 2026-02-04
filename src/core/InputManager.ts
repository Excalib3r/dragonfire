export class InputManager {
    keys: { [key: string]: boolean } = {}

    constructor() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true
        })
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false
        })
    }

    isKeyDown(code: string): boolean {
        return !!this.keys[code]
    }

    getAxisRaw(axis: 'Horizontal' | 'Vertical'): number {
        if (axis === 'Horizontal') {
            if (this.isKeyDown('KeyA') || this.isKeyDown('ArrowLeft')) return -1
            if (this.isKeyDown('KeyD') || this.isKeyDown('ArrowRight')) return 1
        } else if (axis === 'Vertical') {
            if (this.isKeyDown('KeyW') || this.isKeyDown('ArrowUp')) return 1
            if (this.isKeyDown('KeyS') || this.isKeyDown('ArrowDown')) return -1
        }
        return 0
    }
}
