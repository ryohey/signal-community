import { Sequencer, WorkletSynthesizer } from "spessasynth_lib"
import processorUrl from "spessasynth_lib/dist/spessasynth_processor.min.js?url"

interface Engine {
  context: AudioContext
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
  private engine: Promise<Engine> | null = null
  private sequencer: Sequencer | null = null
  private playing = false
  private loadId = 0
  private readonly listeners = new Set<() => void>()

  constructor(private readonly options: SongPlayerOptions) {}

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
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

  async playSong(midi: ArrayBuffer) {
    const id = ++this.loadId
    const { context, sequencer } = await this.getEngine()
    await context.resume()
    // Another song was chosen while the engine was loading
    if (id !== this.loadId) {
      return
    }
    // The sequencer takes the buffer over, so it gets its own copy
    sequencer.loadNewSongList([{ binary: midi.slice(0) }])
    sequencer.play()
    this.setPlaying(true)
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
    const context = new AudioContext()
    const [soundFont] = await Promise.all([
      this.options.loadSoundFont(),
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
    this.sequencer = sequencer
    return { context, synth, sequencer }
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
