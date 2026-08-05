import type { ComponentProps, ComponentType } from 'react';
import { View } from 'react-native';

import type { DuixAvatarStatus } from './DuixAvatar.types';

type DuixAvatarViewProps = ComponentProps<typeof View> & {
  onStatusChange?: (event: { nativeEvent: DuixAvatarStatus }) => void;
};

// TypeScript resolves this fallback; Metro picks the platform-specific view at runtime.
export const DuixAvatarView = View as ComponentType<DuixAvatarViewProps>;
