export type EventCategory = 'ambient' | 'local' | 'story' | 'rare'

export type EnvironmentalEventType =
  | 'castle-bird-land'
  | 'castle-bird-head-turn'
  | 'castle-bird-wing-adjust'
  | 'castle-bird-takeoff'
  | 'castle-lantern-flicker'
  | 'castle-window-toggle'
  | 'castle-raindrop-ripple'
  | 'castle-shooting-star'
  | 'castle-cloud-shadow'
  | 'paper-train-pass'
  | 'paper-corner-lift'
  | 'paper-visor-glint'
  | 'paper-loose-page'
  | 'paper-city-window-glow'
  | 'paper-distant-flock'

export interface ScheduledEventDef {
  type: EnvironmentalEventType
  category: EventCategory
  minDelayMs: number
  maxDelayMs: number
  durationMs: number
  /** Optional causal follow-up chain (e.g. bird lands -> head turn -> lantern flicker -> takeoff) */
  followUp?: { type: EnvironmentalEventType; delayMs: number }[]
}

export interface ActiveEnvironmentalEvent {
  id: number
  type: EnvironmentalEventType
  category: EventCategory
  startedAt: number
  durationMs: number
}

export type EventBudgetMode = 'full' | 'reduced' | 'off'

export const CASTLE_EVENT_DEFS: ScheduledEventDef[] = [
  {
    type: 'castle-bird-land',
    category: 'story',
    minDelayMs: 6500,
    maxDelayMs: 14000,
    durationMs: 11500,
    followUp: [
      { type: 'castle-bird-head-turn', delayMs: 2400 },
      { type: 'castle-lantern-flicker', delayMs: 4600 },
      { type: 'castle-bird-wing-adjust', delayMs: 6400 },
      { type: 'castle-bird-takeoff', delayMs: 9200 },
    ],
  },
  {
    type: 'castle-window-toggle',
    category: 'story',
    minDelayMs: 8000,
    maxDelayMs: 17000,
    durationMs: 7500,
  },
  {
    type: 'castle-raindrop-ripple',
    category: 'local',
    minDelayMs: 3200,
    maxDelayMs: 6800,
    durationMs: 2100,
  },
  {
    type: 'castle-shooting-star',
    category: 'rare',
    minDelayMs: 12000,
    maxDelayMs: 24000,
    durationMs: 1800,
  },
  {
    type: 'castle-cloud-shadow',
    category: 'ambient',
    minDelayMs: 9000,
    maxDelayMs: 18000,
    durationMs: 6500,
  },
]

export const PAPER_WORLD_EVENT_DEFS: ScheduledEventDef[] = [
  {
    type: 'paper-train-pass',
    category: 'story',
    minDelayMs: 5500,
    maxDelayMs: 11500,
    durationMs: 7200,
    followUp: [{ type: 'paper-city-window-glow', delayMs: 1600 }],
  },
  {
    type: 'paper-visor-glint',
    category: 'local',
    minDelayMs: 4200,
    maxDelayMs: 9000,
    durationMs: 2400,
  },
  {
    type: 'paper-corner-lift',
    category: 'local',
    minDelayMs: 4800,
    maxDelayMs: 10500,
    durationMs: 3100,
  },
  {
    type: 'paper-loose-page',
    category: 'story',
    minDelayMs: 7500,
    maxDelayMs: 15500,
    durationMs: 6400,
  },
  {
    type: 'paper-distant-flock',
    category: 'rare',
    minDelayMs: 13000,
    maxDelayMs: 23000,
    durationMs: 9000,
  },
]

/**
 * Deterministic-capable bounded random event scheduler that prevents synchronized loops,
 * pauses cleanly when environments are offscreen or tabs are hidden, and respects motion budgets.
 */
export class EnvironmentalEventScheduler {
  private defs: ScheduledEventDef[]
  private listeners = new Set<(active: ActiveEnvironmentalEvent[]) => void>()
  private timers = new Set<ReturnType<typeof setTimeout>>()
  private active = new Map<number, ActiveEnvironmentalEvent>()
  private nextId = 1
  private running = false
  private budget: EventBudgetMode = 'full'
  private rng: () => number

  constructor(defs: ScheduledEventDef[], rng: () => number = Math.random) {
    this.defs = defs
    this.rng = rng
  }

  public setBudget(budget: EventBudgetMode): void {
    this.budget = budget
    if (budget === 'off') {
      this.stop()
      this.active.clear()
      this.emit()
    }
  }

  public subscribe(fn: (active: ActiveEnvironmentalEvent[]) => void): () => void {
    this.listeners.add(fn)
    fn(Array.from(this.active.values()))
    return () => {
      this.listeners.delete(fn)
    }
  }

  public start(): void {
    if (this.running || this.budget === 'off') return
    this.running = true
    // Stagger initial schedule organically so events never fire in lockstep
    this.defs.forEach((def, idx) => {
      if (this.budget === 'reduced' && (def.category === 'rare' || def.category === 'local')) return
      const initialDelay = 1200 + idx * 1450 + Math.round(this.rng() * 2200)
      this.scheduleSingle(def, initialDelay)
    })
  }

  public stop(): void {
    this.running = false
    this.timers.forEach((t) => clearTimeout(t))
    this.timers.clear()
    if (this.active.size > 0) {
      this.active.clear()
      this.emit()
    }
  }

  public getActiveEvents(): ActiveEnvironmentalEvent[] {
    return Array.from(this.active.values())
  }

  private scheduleSingle(def: ScheduledEventDef, delayMs: number): void {
    if (!this.running || this.budget === 'off') return
    const t = setTimeout(() => {
      this.timers.delete(t)
      if (!this.running || this.budget === 'off') return
      if (typeof document !== 'undefined' && document.hidden) {
        this.scheduleSingle(def, 3000)
        return
      }

      this.fireEvent(def.type, def.category, def.durationMs)

      if (def.followUp && this.budget === 'full') {
        for (const step of def.followUp) {
          const ft = setTimeout(() => {
            this.timers.delete(ft)
            if (!this.running) return
            this.fireEvent(step.type, 'local', 2400)
          }, step.delayMs)
          this.timers.add(ft)
        }
      }

      const span = Math.max(500, def.maxDelayMs - def.minDelayMs)
      const nextDelay =
        (def.minDelayMs + Math.round(this.rng() * span)) * (this.budget === 'reduced' ? 1.8 : 1)
      this.scheduleSingle(def, nextDelay + def.durationMs * 0.45)
    }, delayMs)
    this.timers.add(t)
  }

  private fireEvent(type: EnvironmentalEventType, category: EventCategory, durationMs: number): void {
    const id = this.nextId++
    this.active.set(id, { id, type, category, startedAt: Date.now(), durationMs })
    this.emit()

    const clearTimer = setTimeout(() => {
      this.timers.delete(clearTimer)
      this.active.delete(id)
      this.emit()
    }, durationMs)
    this.timers.add(clearTimer)
  }

  private emit(): void {
    const list = Array.from(this.active.values())
    this.listeners.forEach((fn) => fn(list))
  }
}
