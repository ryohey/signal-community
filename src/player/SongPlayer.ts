import type { Sequencer, WorkletSynthesizer } from "spessasynth_lib"
import processorUrl from "spessasynth_lib/dist/spessasynth_processor.min.js?url"

interface Engine {
  synth: WorkletSynthesizer
  sequencer: Sequencer
}

export interface SongPlayerOptions {
  loadSoundFont: () => Promise<ArrayBuffer>
}

/**
 * Plays a MIDI file from start to end. The audio engine and the SoundFont are
 * created with the first song, because browsers only allow sound after a click.
 */
export class SongPlayer {
  private context: AudioContext | null = null
  private engine: Promise<Engine> | null = null
  private sequencer: Sequencer | null = null
  private playing = false
  private loadId = 0
  private readonly listeners = new Set<() => void>()
  private readonly seekListeners = new Set<() => void>()

  constructor(private readonly options: SongPlayerOptions) {}

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Calls back when a seek has reached the player, which takes a moment */
  readonly onSeeked = (listener: () => void) => {
    this.seekListeners.add(listener)
    return () => {
      this.seekListeners.delete(listener)
    }
  }

  readonly getIsPlaying = () => this.playing

  /** Seconds from the start of the song */
  get currentTime() {
    return this.sequencer?.currentTime ?? 0
  }

  get duration() {
    return this.sequencer?.duration ?? 0
  }

  /**
   * Has to be called right in the handler of a click, before anything is
   * awaited. Safari keeps the sound off otherwise.
   */
  unlock() {
    this.context ??= new AudioContext()
    void this.context.resume()
    return this.context
  }

  async playSong(midi: ArrayBuffer) {
    const id = ++this.loadId
    const { sequencer } = await this.getEngine()
    // Another song was chosen while the engine was loading
    if (id !== this.loadId) {
      return
    }
    // The sequencer takes the buffer over, so it gets its own copy
    sequencer.loadNewSongList([{ binary: midi.slice(0) }])
    sequencer.play()
    this.setPlaying(true)
  }

  seek(seconds: number) {
    if (this.sequencer !== null) {
      this.sequencer.currentTime = seconds
    }
  }

  resume() {
    if (this.sequencer === null) {
      return
    }
    this.sequencer.play()
    this.setPlaying(true)
  }

  pause() {
    // Also drops a song that is still loading
    this.loadId++
    this.sequencer?.pause()
    this.setPlaying(false)
  }

  private getEngine() {
    this.engine ??= this.createEngine().catch((e) => {
      // Try again with the next song
      this.engine = null
      throw e
    })
    return this.engine
  }

  private async createEngine(): Promise<Engine> {
    const context = this.unlock()
    const [soundFont, { Sequencer, WorkletSynthesizer }] = await Promise.all([
      this.options.loadSoundFont(),
      import("spessasynth_lib"),
      context.audioWorklet.addModule(processorUrl),
    ])
    const synth = new WorkletSynthesizer(context)
    synth.connect(context.destination)
    await synth.soundBankManager.addSoundBank(soundFont, "main")
    await synth.isReady
    const sequencer = new Sequencer(synth, { skipToFirstNoteOn: false })
    sequencer.eventHandler.addEvent("songEnded", "song-player", () =>
      this.setPlaying(false),
    )
    sequencer.eventHandler.addEvent("timeChange", "song-player", () => {
      for (const listener of this.seekListeners) {
        listener()
      }
    })
    this.sequencer = sequencer
    return { synth, sequencer }
  }

  private setPlaying(playing: boolean) {
    if (this.playing === playing) {
      return
    }
    this.playing = playing
    for (const listener of this.listeners) {
      listener()
    }
  }
}
