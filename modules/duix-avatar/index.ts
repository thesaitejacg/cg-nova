// Re-export the native module. On web, it will be resolved to DuixAvatarModule.web.ts
// and on native platforms to DuixAvatarModule.ts
export { default } from './src/DuixAvatarModule';
export * from './src/DuixAvatar.types';
export { DuixAvatarView } from './src/DuixAvatarView';
