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
    useAppStore.getState().setLoaded(false)
  }

  public override render() {
    return this.state.hasError ? null : this.props.children
  }
}
