import { RoomContext, useTrackVolume, useVoiceAssistant } from '@livekit/react-native'
import { useCallback, useEffect, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { WebView } from 'react-native-webview'

import type { Room } from 'livekit-client'
import type { WebView as WebViewType } from 'react-native-webview'

const styles = StyleSheet.create({
  container: { height: 380, width: 380 },
  webView: { backgroundColor: 'transparent', flex: 1 },
})

const auraHtml = `<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; background: transparent; }
    canvas { display: block; width: 100%; height: 100%; }
  </style>
</head>
<body>
  <canvas id="aura"></canvas>
  <script>
    const canvas = document.getElementById('aura');
    const ctx = canvas.getContext('2d');
    let state = 'connecting';
    let volume = 0;
    let started = false;
    let time = 0;

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(canvas.clientWidth * ratio);
      canvas.height = Math.floor(canvas.clientHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function paint() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const x = width / 2;
      const y = height / 2;
      const active = state === 'speaking' || state === 'thinking';
      const energy = Math.max(active ? 0.22 : 0.08, Math.min(volume, 1));
      const breathing = active ? Math.sin(time * 0.0022) * 0.035 : Math.sin(time * 0.0012) * 0.012;
      const radius = Math.min(width, height) * (0.18 + energy * 0.045 + breathing);

      ctx.clearRect(0, 0, width, height);

      for (let layer = 7; layer >= 0; layer--) {
        const spread = radius * (1.2 + layer * 0.22);
        const alpha = (0.025 + energy * 0.035) * (8 - layer) / 8;
        const gradient = ctx.createRadialGradient(x, y, radius * 0.25, x, y, spread);
        gradient.addColorStop(0, 'rgba(31, 213, 249, ' + alpha + ')');
        gradient.addColorStop(0.48, 'rgba(31, 213, 249, ' + (alpha * 0.55) + ')');
        gradient.addColorStop(1, 'rgba(31, 213, 249, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, spread, 0, Math.PI * 2);
        ctx.fill();
      }

      const core = ctx.createRadialGradient(x - radius * 0.28, y - radius * 0.35, radius * 0.08, x, y, radius);
      core.addColorStop(0, '#F7FEFF');
      core.addColorStop(0.34, '#C5F8FF');
      core.addColorStop(0.72, '#82EAF9');
      core.addColorStop(1, '#1FD5F9');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      time += 16;
      requestAnimationFrame(paint);
    }

    window.addEventListener('resize', resize);
    document.addEventListener('message', event => {
      try {
        const next = JSON.parse(event.data);
        state = next.state || state;
        volume = Number(next.volume) || 0;
      } catch (_) {}
    });
    window.addEventListener('message', event => {
      try {
        const next = JSON.parse(event.data);
        state = next.state || state;
        volume = Number(next.volume) || 0;
      } catch (_) {}
    });
    resize();
    if (!started) { started = true; paint(); }
  </script>
</body>
</html>`
const auraSource = { html: auraHtml }

function AuraWebView({ state, volume }: { state: string, volume: number }) {
  const webViewRef = useRef<WebViewType>(null)
  const payload = JSON.stringify({ state, volume })

  const sendPayload = useCallback(() => {
    webViewRef.current?.postMessage(payload)
  }, [payload])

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
      source={auraSource}
      style={styles.webView}
    />
  )
}

function LiveKitAura() {
  const { audioTrack, state } = useVoiceAssistant()
  const volume = useTrackVolume(audioTrack)

  return <AuraWebView state={state} volume={volume} />
}

export function LiveKitConversationStage({ room }: { room: Room | null }) {
  if (!room)
    return null

  return (
    <View style={styles.container}>
      <RoomContext.Provider value={room}>
        <LiveKitAura />
      </RoomContext.Provider>
    </View>
  )
}
