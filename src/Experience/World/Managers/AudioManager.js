import * as THREE from 'three'
import Experience from '../../Experience'

export default class AudioManager {
    constructor() {
        this.experience = new Experience()
        this.camera = this.experience.camera.instance
        this.listener = new THREE.AudioListener()
        this.camera.add(this.listener)

        this.loader = new THREE.AudioLoader()
        this.sounds = new Map()
        this.bufferCache = new Map()

        this.masterGain = this.listener.context.createGain()
        this.masterGain.connect(this.listener.context.destination)

        this.masterVolume = 1
        this.muted = false

        this.maxPositional = 64
        this.currentPositionalCount = 0

        // resume on first user gesture (mobile autoplay policy)
        window.addEventListener('pointerdown', () => this.resumeAudioContext(), { once: true })
    }

    /** Resume audio context (mobile support) */
    resumeAudioContext() {
        const ctx = this.listener.context
        if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
            ctx.resume()
        }
    }

    /** Preload and cache an AudioBuffer */
    async loadBuffer(url) {
        if (this.bufferCache.has(url)) return this.bufferCache.get(url)
        const buffer = await new Promise((resolve, reject) => {
            this.loader.load(url, resolve, undefined, reject)
        })
        this.bufferCache.set(url, buffer)
        return buffer
    }

    /**
     * Create a sound entry
     * @param {string} id unique id
     * @param {object} options
     *   - url: path to audio file
     *   - type: 'global' | 'positional'
     *   - volume, loop, refDistance, rolloffFactor
     */
    async create(id, options = {}) {
        if (!options.url) throw new Error('AudioManager.create: missing url')

        const type = options.type || 'global'
        const buffer = await this.loadBuffer(options.url)

        let audio
        if (type === 'positional') {
            if (this.currentPositionalCount >= this.maxPositional) {
                console.warn('AudioManager: positional limit reached, fallback to global for', id)
                audio = new THREE.Audio(this.listener)
            } else {
                audio = new THREE.PositionalAudio(this.listener)
                audio.setRefDistance(options.refDistance ?? 20)
                audio.setRolloffFactor(options.rolloffFactor ?? 1)
                this.currentPositionalCount++
            }
        } else {
            audio = new THREE.Audio(this.listener)
        }

        audio.setBuffer(buffer)
        audio.setLoop(!!options.loop)
        audio.setVolume(options.volume ?? 1)

        this.sounds.set(id, { audio, options })
        return id
    }

    /** Attach positional audio to a 3D object */
    attach(id, object3d) {
        const entry = this.sounds.get(id)
        if (!entry) {
            console.warn(`AudioManager.attach: unknown id '${id}'`)
            return
        }
        object3d.add(entry.audio)
    }

    /** Play an existing sound */
    play(id, opts = {}) {
        const entry = this.sounds.get(id)
        if (!entry) return
        const { audio } = entry

        if (typeof opts.volume === 'number') audio.setVolume(opts.volume)
        if (typeof opts.loop === 'boolean') audio.setLoop(opts.loop)
        try {
            audio.play()
        } catch (err) {
            console.warn('AudioManager.play error:', err)
        }
    }

    /** Stop one sound */
    stop(id) {
        const entry = this.sounds.get(id)
        if (!entry) return
        try {
            entry.audio.stop()
        } catch { }
    }

    /** Stop all sounds */
    stopAll() {
        for (const [id, entry] of this.sounds) {
            try { entry.audio.stop() } catch { }
        }
    }

    /** Set master volume (0–1) */
    setMasterVolume(v) {
        this.masterVolume = Math.max(0, Math.min(1, v))
        this.masterGain.gain.value = this.masterVolume * (this.muted ? 0 : 1)
    }

    /** Mute/unmute everything */
    setMuted(flag) {
        this.muted = !!flag
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume
    }

    /** Fade a sound in/out */
    fade(id, { from = null, to = 0, duration = 1, onComplete = null } = {}) {
        const entry = this.sounds.get(id)
        if (!entry) return
        const audio = entry.audio
        const start = from ?? audio.getVolume()
        const target = Math.max(0, Math.min(1, to))
        const startTime = performance.now()

        const step = (now) => {
            const t = Math.min(1, (now - startTime) / (duration * 1000))
            const value = start + (target - start) * t
            audio.setVolume(value)
            if (t < 1) requestAnimationFrame(step)
            else if (onComplete) onComplete()
        }
        requestAnimationFrame(step)
    }

    /** Dispose of a sound completely */
    dispose(id) {
        const entry = this.sounds.get(id)
        if (!entry) return
        try { entry.audio.stop() } catch { }
        if (entry.audio.isPositionalAudio) this.currentPositionalCount--
        this.sounds.delete(id)
    }

    /** Get THREE.Audio or THREE.PositionalAudio instance */
    get(id) {
        const entry = this.sounds.get(id)
        return entry ? entry.audio : null
    }
}
