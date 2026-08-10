/* eslint-disable max-lines-per-function */

import { useRouter } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Modal, StyleSheet, Text, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { getEnvironment } from '@/config/env'
import { avatarService } from '@/services/avatar/avatar-service'
import { colors } from '@/theme/colors'

import { DuixAvatarView } from '../../../../modules/duix-avatar'

import type { DuixAvatarStatus } from '../../../../modules/duix-avatar'

const styles = StyleSheet.create({
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  brand: { color: colors.text, fontSize: 26, fontWeight: '800' },
  container: {
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'space-between',
    padding: 24,
    paddingBottom: 32,
    paddingTop: 56,
  },
  hiddenAvatar: { height: 1, opacity: 0, width: 1 },
  modal: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    padding: 14,
    width: '100%',
  },
  modalCopy: { color: colors.textSubtle, fontSize: 14, lineHeight: 20 },
  modalTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
  progressFill: { backgroundColor: colors.brand, borderRadius: 99, height: '100%' },
  progressTrack: {
    backgroundColor: colors.brandSoft,
    borderRadius: 99,
    height: 8,
    overflow: 'hidden',
  },
  status: { color: colors.textSubtle, fontSize: 14 },
  title: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 48,
    textAlign: 'center',
  },
})

function AvatarDownloadModal({
  isVisible,
  onClose,
}: {
  isVisible: boolean
  onClose: () => void
}) {
  const router = useRouter()
  const [downloadStarted, setDownloadStarted] = useState(false)
  const [status, setStatus] = useState<DuixAvatarStatus>({
    message: 'Ready to download Leo',
    progress: null,
    stage: 'initializing',
  })
  const hasInitializedRef = useRef(false)
  const hasNavigatedRef = useRef(false)
  const [shouldNavigate, setShouldNavigate] = useState(false)

  useEffect(() => {
    if (!shouldNavigate || isVisible)
      return

    // Let React Native remove the Modal/native avatar hierarchy before the
    // practice screen mounts its own DUIX view.
    let secondFrame = 0
    const frame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        router.push('/practice')
      })
    })

    return () => {
      cancelAnimationFrame(frame)
      if (secondFrame)
        cancelAnimationFrame(secondFrame)
    }
  }, [isVisible, router, shouldNavigate])

  const initializeAvatar = useCallback(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true
      void avatarService.initialize()
    }
  }, [])

  const handleStatus = useCallback(
    (event: { nativeEvent: DuixAvatarStatus }) => {
      const nextStatus = { ...event.nativeEvent, progress: event.nativeEvent.progress ?? null }
      setStatus(nextStatus)
      if (nextStatus.stage === 'ready' && !hasNavigatedRef.current) {
        hasNavigatedRef.current = true
        onClose()
        setShouldNavigate(true)
      }
    },
    [onClose],
  )

  return (
    <Modal animationType="fade" transparent visible={isVisible}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Download Leo</Text>
          <Text style={styles.modalCopy}>
            Leo needs to be downloaded once before your first practice session.
          </Text>
          {downloadStarted
            ? (
                <>
                  <Text style={styles.status}>{status.message}</Text>
                  <Text style={styles.status}>
                    {typeof status.progress === 'number' ? `${status.progress}%` : ''}
                  </Text>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${status.progress ?? 0}%` }]} />
                  </View>
                  <DuixAvatarView
                    onLayout={initializeAvatar}
                    onStatusChange={handleStatus}
                    style={styles.hiddenAvatar}
                  />
                </>
              )
            : (
                <Button
                  title="Download Leo"
                  size="md"
                  onPress={() => setDownloadStarted(true)}
                />
              )}
        </View>
      </View>
    </Modal>
  )
}

export function HomeScreen() {
  const router = useRouter()
  const [isModalVisible, setIsModalVisible] = useState(false)

  const startPractice = async () => {
    if (getEnvironment().voiceTransport === 'livekit') {
      router.push('/practice')
      return
    }

    if (avatarService.isModelDownloaded()) {
      router.push('/practice')
      return
    }
    setIsModalVisible(true)
  }

  return (
    <View style={styles.container}>
      <Text selectable style={styles.brand}>
        Nova
      </Text>
      <Text selectable style={styles.title}>
        Practice English
        {`\n`}
        one conversation at a time.
      </Text>
      <Button title="Start Practice" onPress={() => void startPractice()} />

      <AvatarDownloadModal
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />
    </View>
  )
}
