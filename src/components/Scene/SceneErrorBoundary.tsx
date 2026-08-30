import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useAppStore } from '@/store/useAppStore'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export default class SceneErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('[SceneErrorBoundary] 3D Scene encountered an error, falling back to CSS cosmic view:', error, errorInfo)
    // Force the loader to dismiss so visitor is never blocked
    useAppStore.getState().setLoaded(true)
  }

  public override render() {
    if (this.state.hasError) {
      return (
        <div
          className="fixed inset-0 z-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 70% 30%, rgba(63, 216, 255, 0.08), transparent 60%), radial-gradient(ellipse 60% 50% at 20% 70%, rgba(124, 92, 255, 0.08), transparent 60%), var(--void)',
          }}
        />
      )
    }

    return this.props.children
  }
}
