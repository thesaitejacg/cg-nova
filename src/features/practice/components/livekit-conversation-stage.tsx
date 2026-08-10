import {
  RoomContext,
  useMultibandTrackVolume,
  useVoiceAssistant,
} from '@livekit/react-native'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { WebView } from 'react-native-webview'

import type { Room } from 'livekit-client'
import type { WebView as WebViewType } from 'react-native-webview'

const COLUMN_COUNT = 21

const styles = StyleSheet.create({
  container: { height: 320, width: 320 },
  webView: { backgroundColor: 'transparent', flex: 1 },
})

// Mirrors the official @agents-ui/agent-audio-visualizer-grid component. The
// WebView is visual-only; the native LiveKit room supplies agent state/bands.
// eslint-disable-next-line max-lines-per-function
function createGridHtml(activeColor: string, inactiveColor: string): string {
  return String.raw`<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; background: transparent; }
    #grid { align-content: center; display: grid; gap: 6px; grid-template-columns: repeat(21, 1fr); height: 100%; justify-content: center; width: 100%; }
    .cell { align-self: center; background: ${inactiveColor}; border-radius: 999px; height: 7px; justify-self: center; transition: background-color 100ms ease-out, box-shadow 100ms ease-out, transform 100ms ease-out; width: 7px; }
    .cell.highlighted { background: ${activeColor}; box-shadow: 0 0 10px ${inactiveColor}; transform: scale(1.08); }
  </style>
</head>
<body>
  <div id="grid"></div>
  <script>
    const columns = 21;
    const rows = 21;
    const interval = 100;
    const speakingSpread = 6;
    const animationRadius = 5;
    const grid = document.getElementById('grid');
    const cells = Array.from({ length: columns * rows }, (_, index) => {
      const element = document.createElement('div');
      element.className = 'cell';
      element.dataset.index = String(index);
      grid.appendChild(element);
      return element;
    });
    let state = 'connecting';
    let volumeBands = Array(columns).fill(0);
    let sequenceIndex = 0;

    function connectingSequence() {
      const result = [];
      const centerY = Math.floor(rows / 2);
      const topLeft = { x: Math.max(0, centerY - animationRadius), y: Math.max(0, centerY - animationRadius) };
      const bottomRight = { x: columns - 1 - topLeft.x, y: Math.min(rows - 1, centerY + radius) };
      for (let x = topLeft.x; x <= bottomRight.x; x++) result.push({ x, y: topLeft.y });
      for (let y = topLeft.y + 1; y <= bottomRight.y; y++) result.push({ x: bottomRight.x, y });
      for (let x = bottomRight.x - 1; x >= topLeft.x; x--) result.push({ x, y: bottomRight.y });
      for (let y = bottomRight.y - 1; y > topLeft.y; y--) result.push({ x: topLeft.x, y });
      return result;
    }

    function animationSequence() {
      const middleX = Math.floor(columns / 2);
      const middleY = Math.floor(rows / 2);
      if (state === 'thinking') {
        const result = [];
        for (let x = middleX - animationRadius; x <= middleX + animationRadius; x++) result.push({ x, y: middleY });
        for (let x = middleX + animationRadius; x >= middleX - animationRadius; x--) result.push({ x, y: middleY });
        return result;
      }
      if (state === 'connecting' || state === 'initializing') return connectingSequence();
      if (state === 'listening') return [{ x: middleX, y: middleY }, { x: -1, y: -1 }, { x: -1, y: -1 }, { x: -1, y: -1 }];
      return [{ x: middleX, y: middleY }];
    }

    function paint() {
      const highlighted = state === 'speaking'
        ? null
        : animationSequence()[sequenceIndex % animationSequence().length];
      const rowMidPoint = Math.floor(rows / 2);

      cells.forEach((cell, index) => {
        const y = Math.floor(index / columns);
        const x = index % columns;
        const active = state === 'speaking'
          ? Math.abs(rowMidPoint - y) <= Math.round((volumeBands[x] || 0) * speakingSpread)
          : highlighted.x === x && highlighted.y === y;
        cell.classList.toggle('highlighted', active);
      });
    }

    function receive(event) {
      try {
        const next = JSON.parse(event.data);
        state = next.state || state;
        volumeBands = Array.isArray(next.volumeBands) ? next.volumeBands : volumeBands;
        sequenceIndex = 0;
        paint();
      } catch (_) {}
    }

    document.addEventListener('message', receive);
    window.addEventListener('message', receive);
    setInterval(() => {
      if (state !== 'speaking') {
        sequenceIndex += 1;
        paint();
      }
    }, interval);
    paint();
  </script>
</body>
</html>`
}

function GridWebView({
  activeColor,
  inactiveColor,
  state,
  volumeBands,
}: {
  activeColor: string
  inactiveColor: string
  state: string
  volumeBands: number[]
}) {
  const webViewRef = useRef<WebViewType>(null)
  const payload = JSON.stringify({ state, volumeBands })
  const source = useMemo(
    () => ({ html: createGridHtml(activeColor, inactiveColor) }),
    [activeColor, inactiveColor],
  )
  const sendPayload = useCallback(() => webViewRef.current?.postMessage(payload), [payload])

  useEffect(() => {
    sendPayload()
  }, [sendPayload])

  return (
    <WebView
      ref={webViewRef}
      javaScriptEnabled
      onLoadEnd={sendPayload}
      originWhitelist={['*']}
      scrollEnabled={false}
      source={source}
      style={styles.webView}
    />
  )
}

function LiveKitGridBridge({ onUpdate }: { onUpdate: (state: string, volumeBands: number[]) => void }) {
  const { audioTrack, state } = useVoiceAssistant()
  const volumeBands = useMultibandTrackVolume(audioTrack, {
    bands: COLUMN_COUNT,
    maxFrequency: 8000,
    minFrequency: 1000,
  })

  useEffect(() => {
    onUpdate(state, volumeBands)
  }, [onUpdate, state, volumeBands])

  return null
}

export function LiveKitConversationStage({
  activeColor,
  inactiveColor,
  room,
}: {
  activeColor: string
  inactiveColor: string
  room: Room | null
}) {
  const [agentState, setAgentState] = useState('connecting')
  const [agentVolumeBands, setAgentVolumeBands] = useState<number[]>(() => Array.from({ length: COLUMN_COUNT }).fill(0) as number[])
  const updateGrid = useCallback((state: string, volumeBands: number[]) => {
    setAgentState(state)
    setAgentVolumeBands(volumeBands)
  }, [])

  return (
    <View style={styles.container}>
      <GridWebView
        activeColor={activeColor}
        inactiveColor={inactiveColor}
        state={agentState}
        volumeBands={agentVolumeBands}
      />
      {room && (
        <RoomContext.Provider value={room}>
          <LiveKitGridBridge onUpdate={updateGrid} />
        </RoomContext.Provider>
      )}
    </View>
  )
}
