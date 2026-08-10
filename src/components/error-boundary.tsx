import { Component } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { ErrorInfo, ReactNode } from 'react'

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  message: {
    marginTop: 8,
    textAlign: 'center',
  },
  retry: {
    backgroundColor: '#161616',
    borderColor: '#353535',
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 20,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
})

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { error: null }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Unhandled application error', { error, errorInfo })
  }

  private retry = (): void => {
    this.setState({ error: null })
  }

  public render(): ReactNode {
    if (this.state.error) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>Try again. If the issue continues, restart Nova.</Text>
          <Pressable accessibilityLabel="Try again" accessibilityRole="button" onPress={this.retry} style={styles.retry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )
    }

    return this.props.children
  }
}
