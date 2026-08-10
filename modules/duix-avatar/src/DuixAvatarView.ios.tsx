import { View } from 'react-native'

import type { DuixAvatarStatus } from './DuixAvatar.types'
import type { ComponentProps, ComponentType } from 'react'

type DuixAvatarViewProps = ComponentProps<typeof View> & {
  onStatusChange?: (event: { nativeEvent: DuixAvatarStatus }) => void
}

export const DuixAvatarView = View as ComponentType<DuixAvatarViewProps>
