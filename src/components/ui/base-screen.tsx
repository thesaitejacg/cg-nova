import { useLocalSearchParams } from 'expo-router'
import { HeaderHeightContext } from 'expo-router/react-navigation'
import React, { useContext, useMemo } from 'react'
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { OfflineBanner } from '@/components/ui/offline-banner'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { useTheme } from '@/theme/tokens'

import {
  HeaderBackButton,
  HeaderConfig,
  HeaderLogo,
  HeaderRightControls,
} from './base-screen-header'

import type { NativeScrollEvent, NativeSyntheticEvent, StyleProp, ViewStyle } from 'react-native'
/**
 * A layout wrapper component for screens.
 * Handles safe area insets, react-navigation header stack options, and standard paddings.
 *
 * @param props - Component props.
 * @param props.children - Main content elements inside the screen.
 * @param props.title - Optional screen title displayed in the header.
 * @param props.headerLeft - Custom component for the left header slot.
 * @param props.headerRight - Custom component for the right header slot.
 * @param props.edges - Override safe-area boundaries (defaults to bottom/left/right if header exists, else all).
 * @param props.style - Inline styling overrides for the outer screen container.
 * @param props.contentStyle - Inline styling overrides for the inner content wrapper.
 * @param props.scrollable - Whether the screen content should be scrollable.
 * @param props.footer - Optional sticky footer rendered outside the scroll/KAV, above the safe area bottom.
 * @returns Renders safe area view with options synced to navigation stack.
 *
 * @example
 * ```tsx
 * <BaseScreen title="Home">
 *   <Text>Welcome Home</Text>
 * </BaseScreen>
 * ```
 */
import type { Edge } from 'react-native-safe-area-context'

function renderHeaderBackButton() {
  return <HeaderBackButton />
}

function renderHeaderLogo() {
  return <HeaderLogo />
}

function renderHeaderRightControls() {
  return <HeaderRightControls />
}

export type BaseScreenProps = {
  children?: React.ReactNode
  headerLeft?: () => React.ReactNode
  headerRight?: () => React.ReactNode
  edges?: Edge[]
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
  scrollable?: boolean
  refreshControl?: never // deprecated, use onRefresh instead
  onRefresh?: () => void
  refreshing?: boolean
  /** Sticky footer rendered outside the KeyboardAvoidingView and scroll area, pinned above the safe area bottom inset. */
  footer?: React.ReactNode
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
  scrollEventThrottle?: number
  scrollRef?: React.RefObject<ScrollView | null>
} & (
  | { type?: 'default' | 'root', title?: string }
  | { type: 'sub', title: string }
)

function getFinalEdges(edges: Edge[] | undefined, hasHeader: boolean): Edge[] {
  if (edges)
    return edges
  return hasHeader ? ['left', 'right'] : ['top', 'left', 'right']
}

// ─── ScreenFooter ─────────────────────────────────────────────────────────────

interface ScreenFooterProps {
  footer: React.ReactNode
  insetsBottom: number
}

function ScreenFooter({ footer, insetsBottom }: ScreenFooterProps) {
  const { colorModes, spacing } = useTheme()
  if (!footer)
    return null

  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: colorModes.border.secondary,
        backgroundColor: colorModes.background.primary,
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.md,
        // Respect safe area bottom and add extra spacing
        paddingBottom: (insetsBottom > 0 ? insetsBottom : spacing.md) + spacing.xl,
      }}
    >
      {footer}
    </View>
  )
}

// ─── ScreenContent ────────────────────────────────────────────────────────────

interface ScreenContentProps {
  scrollable: boolean
  children: React.ReactNode
  headerHeight: number
  contentStyle: StyleProp<ViewStyle>
  isOnline: boolean | null
  hasFooter: boolean
  onRefresh?: () => void
  refreshing?: boolean
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
  scrollEventThrottle?: number
  scrollRef?: React.RefObject<ScrollView | null>
}

function ScreenContent({
  scrollable,
  children,
  headerHeight,
  contentStyle,
  isOnline,
  hasFooter,
  onRefresh,
  refreshing = false,
  onScroll,
  scrollEventThrottle,
  scrollRef,
}: ScreenContentProps) {
  const { spacing, colorModes } = useTheme()

  const refreshControl = onRefresh
    ? (
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colorModes.background.brandSolid}
          colors={[colorModes.background.brandSolid]}
          progressViewOffset={headerHeight}
        />
      )
    : undefined
  const flattenedContentStyle = StyleSheet.flatten(contentStyle) as ViewStyle | undefined
  const hasZeroPaddingTop = flattenedContentStyle?.paddingTop === 0
  const outerPaddingTop = (scrollable || hasZeroPaddingTop) ? 0 : headerHeight

  return (
    <View style={[{ flex: 1 }, { paddingTop: outerPaddingTop }]}>
      <OfflineBanner isOnline={isOnline} />
      {scrollable
        ? (
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1 }}
              contentContainerStyle={[
                {
                  paddingHorizontal: spacing.xl,
                  paddingTop: headerHeight + spacing.xl,
                  // Add overall bottom padding to the page content
                  paddingBottom: Platform.OS === 'ios'
                    ? (hasFooter ? spacing['6xl'] : spacing['7xl'])
                    : (hasFooter ? spacing['3xl'] : spacing['5xl']),
                  gap: spacing.xl,
                },
                contentStyle,
              ]}
              contentInsetAdjustmentBehavior="never"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              alwaysBounceVertical={true}
              refreshControl={refreshControl}
              onScroll={onScroll}
              scrollEventThrottle={scrollEventThrottle}
            >
              {children}
            </ScrollView>
          )
        : (
            <View style={{ flex: 1 }}>
              <View style={[{ flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.xl }, contentStyle]}>
                {children}
              </View>
            </View>
          )}
    </View>
  )
}

// ─── resolveHeaderProps ───────────────────────────────────────────────────────

interface ResolveHeaderPropsArgs {
  type: 'root' | 'sub' | 'default' | undefined
  title: string | undefined
  headerLeft: (() => React.ReactNode) | undefined
  headerRight: (() => React.ReactNode) | undefined
  backTo?: string
}

function resolveHeaderProps({
  type,
  title,
  headerLeft,
  headerRight,
  backTo,
}: ResolveHeaderPropsArgs) {
  let resolvedHeaderLeft = headerLeft
  let resolvedHeaderRight = headerRight
  let resolvedTitle = title

  if (type === 'root' && !backTo) {
    resolvedHeaderLeft = renderHeaderLogo
    resolvedHeaderRight = renderHeaderRightControls
    resolvedTitle = ''
  }
  else if (type === 'sub' || backTo) {
    resolvedHeaderRight = headerRight !== undefined ? headerRight : renderHeaderRightControls
    resolvedHeaderLeft = headerLeft !== undefined ? headerLeft : renderHeaderBackButton
  }

  const hasHeader = Boolean(resolvedTitle || resolvedHeaderLeft || resolvedHeaderRight)
  return { resolvedHeaderLeft, resolvedHeaderRight, resolvedTitle, hasHeader }
}

// ─── BaseScreen ───────────────────────────────────────────────────────────────

export function BaseScreen({
  children,
  title,
  headerLeft,
  headerRight,
  edges,
  style,
  contentStyle,
  scrollable = false,
  onRefresh,
  refreshing,
  footer,
  type,
  onScroll,
  scrollEventThrottle,
  scrollRef,
}: BaseScreenProps) {
  const { colorModes } = useTheme()
  const insets = useSafeAreaInsets()

  const { backTo } = useLocalSearchParams<{ backTo?: string }>()
  const { resolvedHeaderLeft, resolvedHeaderRight, resolvedTitle, hasHeader } = useMemo(
    () => resolveHeaderProps({
      type,
      title,
      headerLeft,
      headerRight,
      backTo,
    }),
    [type, title, headerLeft, headerRight, backTo],
  )

  const contextHeaderHeight = useContext(HeaderHeightContext)
  const headerHeight = contextHeaderHeight || (hasHeader ? (Platform.OS === 'ios' ? 104 : 80) : 0)
  const isOnline = useOnlineStatus()

  const finalEdges = getFinalEdges(edges, hasHeader)

  return (
    <SafeAreaView
      style={[{ flex: 1, backgroundColor: colorModes.background.primary }, style]}
      edges={finalEdges}
    >
      <HeaderConfig
        title={resolvedTitle}
        hasHeader={hasHeader}
        headerLeft={resolvedHeaderLeft}
        headerRight={resolvedHeaderRight}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
      >
        <ScreenContent
          scrollable={scrollable}
          headerHeight={headerHeight}
          contentStyle={contentStyle}
          isOnline={isOnline}
          hasFooter={!!footer}
          onRefresh={onRefresh}
          refreshing={refreshing}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          scrollRef={scrollRef}
        >
          {children}
        </ScreenContent>
      </KeyboardAvoidingView>
      {/* Footer lives OUTSIDE the KAV so it stays anchored at the bottom
          even when the keyboard is open — it never gets pushed up */}
      <ScreenFooter footer={footer} insetsBottom={insets.bottom} />
    </SafeAreaView>
  )
}
