'use client'

import { Component, Suspense, type ReactNode } from 'react'

type Props = { children: ReactNode; fallback?: ReactNode; name?: string }
type State = { failed: boolean }

/**
 * Isolates each asset: if a GLB/HDR is missing or broken (e.g. the pipeline
 * has not been run yet) the rest of the world keeps rendering.
 */
export class Safe extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn(`[BANLOG] asset "${this.props.name ?? 'unknown'}" failed to load — run \`npm run assets\`.`, error)
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null
    return <Suspense fallback={null}>{this.props.children}</Suspense>
  }
}
