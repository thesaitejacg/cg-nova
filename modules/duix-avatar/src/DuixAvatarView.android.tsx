import { requireNativeView } from 'expo'

import type { DuixAvatarStatus } from './DuixAvatar.types'
import type { ViewProps } from 'react-native'

export type DuixAvatarViewProps = ViewProps & {
  onStatusChange?: (event: { nativeEvent: DuixAvatarStatus }) => void
}

export const DuixAvatarView = requireNativeView<DuixAvatarViewProps>('DuixAvatar')
