import { requireNativeView } from 'expo';
import type { ViewProps } from 'react-native';

import type { DuixAvatarStatus } from './DuixAvatar.types';

export type DuixAvatarViewProps = ViewProps & {
  onStatusChange?: (event: { nativeEvent: DuixAvatarStatus }) => void;
};

export const DuixAvatarView = requireNativeView<DuixAvatarViewProps>('DuixAvatar');
