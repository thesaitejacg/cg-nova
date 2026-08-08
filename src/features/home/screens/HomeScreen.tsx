import { useRouter } from 'expo-router';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useCallback, useRef, useState } from 'react';

import { PrimaryButton } from '@/components/PrimaryButton';
import { avatarService } from '@/services/avatar/avatarService';
import { colors } from '@/theme/colors';
import { DuixAvatarView } from '../../../../modules/duix-avatar';
import type { DuixAvatarStatus } from '../../../../modules/duix-avatar';

export function HomeScreen() {
  const router = useRouter();
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [status, setStatus] = useState<DuixAvatarStatus>({
    message: 'Ready to download Leo',
    progress: null,
    stage: 'initializing',
  });
  const hasInitialized = useRef(false);
  const hasNavigated = useRef(false);

  const startPractice = async () => {
    if (avatarService.isModelDownloaded()) {
      router.push('/practice');
      return;
    }
    hasInitialized.current = false;
    hasNavigated.current = false;
    setDownloadStarted(false);
    setStatus({ message: 'Ready to download Leo', progress: null, stage: 'initializing' });
    setModalVisible(true);
  };

  const initializeAvatar = useCallback(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      void avatarService.initialize();
    }
  }, []);

  const handleStatus = useCallback(
    (event: { nativeEvent: DuixAvatarStatus }) => {
      const nextStatus = { ...event.nativeEvent, progress: event.nativeEvent.progress ?? null };
      setStatus(nextStatus);
      if (nextStatus.stage === 'ready' && !hasNavigated.current) {
        hasNavigated.current = true;
        setModalVisible(false);
        router.push('/practice');
      }
    },
    [router],
  );

  return (
    <View style={styles.container}>
      <Text selectable style={styles.brand}>
        Nova
      </Text>
      <Text selectable style={styles.title}>
        Practice English{`\n`}one conversation at a time.
      </Text>
      <PrimaryButton label="Start Practice" onPress={() => void startPractice()} />

      <Modal animationType="fade" transparent visible={isModalVisible}>
        <View style={styles.backdrop}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Download Leo</Text>
            <Text style={styles.modalCopy}>
              Leo needs to be downloaded once before your first practice session.
            </Text>
            {downloadStarted ? (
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
            ) : (
              <PrimaryButton
                compact
                label="Download Leo"
                onPress={() => setDownloadStarted(true)}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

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
});
