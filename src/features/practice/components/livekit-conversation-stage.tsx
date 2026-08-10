import { RoomContext, useTrackVolume, useVoiceAssistant } from '@livekit/react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { WebView } from 'react-native-webview'

import type { Room } from 'livekit-client'
import type { WebView as WebViewType } from 'react-native-webview'

const styles = StyleSheet.create({
  container: { height: 380, width: 380 },
  webView: { backgroundColor: 'transparent', flex: 1 },
})

// Uses the official LiveKit Agents UI Aura GLSL source inside a WebView. The
// native app owns the room/audio; the WebView receives only agent state/volume.
const auraHtml = String.raw`<!doctype html>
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
    // Aura shader © 2026 UNCRN LLC / LiveKit. Licensed under Polyform Non-Resale 1.0.
    const canvas = document.getElementById('aura');
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    let state = 'connecting';
    let volume = 0;
    const vertexSource = 'attribute vec2 aPosition; void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }';
    const fragmentSource = 'precision mediump float; uniform float iTime; uniform vec3 iResolution; uniform float uSpeed; uniform float uBlur; uniform float uScale; uniform float uShape; uniform float uFrequency; uniform float uAmplitude; uniform float uBloom; uniform float uMix; uniform float uSpacing; uniform float uColorShift; uniform float uVariance; uniform float uSmoothing; uniform float uMode; uniform vec3 uColor; const float TAU = 6.283185; vec2 randFibo(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.xx + p.yx) * p.xy); } vec3 Tonemap(vec3 x) { x *= 4.0; return x / (1.0 + x); } float luma(vec3 color) { return dot(color, vec3(0.299, 0.587, 0.114)); } vec3 rgb2hsv(vec3 c) { vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); float e = 1.0e-10; return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x); } vec3 hsv2rgb(vec3 c) { vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0); vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www); return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y); } float sdCircle(vec2 st, float r) { return length(st) - r; } vec2 turb(vec2 pos, float t, float it) { mat2 rotation = mat2(0.6, -0.25, 0.25, 0.9); mat2 layerRotation = mat2(0.6, -0.8, 0.8, 0.6); float frequency = mix(2.0, 15.0, uFrequency); float amplitude = uAmplitude; float animTime = t * 0.1 * uSpeed; const int LAYERS = 4; for(int i = 0; i < LAYERS; i++) { vec2 rotatedPos = pos * rotation; vec2 wave = sin(frequency * rotatedPos + float(i) * animTime + it); pos += (amplitude / frequency) * rotation[0] * wave; rotation *= layerRotation; amplitude *= mix(1.0, max(wave.x, wave.y), uVariance); frequency *= 1.4; } return pos; } const float ITERATIONS = 36.0; void main() { vec2 uv = gl_FragCoord.xy / iResolution.xy; vec3 pp = vec3(0.0); vec3 bloom = vec3(0.0); float t = iTime * 0.5; vec2 pos = uv - 0.5; vec2 prevPos = turb(pos, t, -1.0 / ITERATIONS); float spacing = mix(1.0, TAU, uSpacing); for(float i = 1.0; i < ITERATIONS + 1.0; i++) { float iter = i / ITERATIONS; vec2 st = turb(pos, t, iter * spacing); float d = abs(sdCircle(st, uScale)); float pd = distance(st, prevPos); prevPos = st; float dynamicBlur = exp2(pd * 2.0 * 1.4426950408889634) - 1.0; float ds = smoothstep(0.0, uBlur * 0.05 + max(dynamicBlur * uSmoothing, 0.001), d); vec3 color = uColor; if(uColorShift > 0.01) { vec3 hsv = rgb2hsv(color); hsv.x = fract(hsv.x + (1.0 - iter) * uColorShift * 0.3); color = hsv2rgb(hsv); } float invd = 1.0 / max(d + dynamicBlur, 0.001); pp += (ds - 1.0) * color; bloom += clamp(invd, 0.0, 250.0) * color; } pp *= 1.0 / ITERATIONS; bloom = bloom / (bloom + 2e4); vec3 color = (-pp + bloom * 3.0 * uBloom) * 1.2; color += (randFibo(gl_FragCoord.xy).x - 0.5) / 255.0; color = Tonemap(color); float alpha = luma(color) * uMix; gl_FragColor = vec4(color * uMix, alpha); }';

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    }

    const program = gl && gl.createProgram();
    if (program) {
      gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
      gl.linkProgram(program);
      gl.useProgram(program);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    }

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(canvas.clientWidth * ratio);
      canvas.height = Math.floor(canvas.clientHeight * ratio);
    }

    function settings() {
      const audio = Math.max(0, Math.min(1, volume));
      if (state === 'speaking') return [70, 0.2 + 0.2 * audio, 0.75, 1.25, 1.5];
      if (state === 'thinking' || state === 'connecting' || state === 'initializing') return [30, 0.3, 0.5, 1.0, 0.5 + (Math.sin(performance.now() * 0.004) + 1.0)];
      if (state === 'listening' || state === 'pre-connect-buffering') return [20, 0.3, 1.0, 0.7, 1.75 + Math.sin(performance.now() * 0.01) * 0.25];
      return [10, 0.2, 1.2, 0.4, 1.0];
    }

    const uniform = name => gl.getUniformLocation(program, name);
    function paint(now) {
      if (!gl || !program) return;
      const values = settings();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniform('iTime'), now / 1000);
      gl.uniform3f(uniform('iResolution'), canvas.width, canvas.height, 1);
      gl.uniform1f(uniform('uSpeed'), values[0]);
      gl.uniform1f(uniform('uScale'), values[1]);
      gl.uniform1f(uniform('uAmplitude'), values[2]);
      gl.uniform1f(uniform('uFrequency'), values[3]);
      gl.uniform1f(uniform('uMix'), values[4]);
      gl.uniform1f(uniform('uBlur'), 0.2);
      gl.uniform1f(uniform('uShape'), 1.0);
      gl.uniform1f(uniform('uBloom'), 0.0);
      gl.uniform1f(uniform('uSpacing'), 0.5);
      gl.uniform1f(uniform('uColorShift'), 0.3);
      gl.uniform1f(uniform('uVariance'), 0.1);
      gl.uniform1f(uniform('uSmoothing'), 1.0);
      gl.uniform1f(uniform('uMode'), 0.0);
      gl.uniform3f(uniform('uColor'), 0.1215686, 0.8352941, 0.9764706);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
    requestAnimationFrame(paint);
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

function LiveKitAuraBridge({ onUpdate }: { onUpdate: (state: string, volume: number) => void }) {
  const { audioTrack, state } = useVoiceAssistant()
  const volume = useTrackVolume(audioTrack)

  useEffect(() => {
    onUpdate(state, volume)
  }, [onUpdate, state, volume])

  return null
}

export function LiveKitConversationStage({ room }: { room: Room | null }) {
  const [agentState, setAgentState] = useState('connecting')
  const [agentVolume, setAgentVolume] = useState(0)
  const updateAura = useCallback((state: string, volume: number) => {
    setAgentState(state)
    setAgentVolume(volume)
  }, [])

  return (
    <View style={styles.container}>
      <AuraWebView state={agentState} volume={agentVolume} />
      {room && (
        <RoomContext.Provider value={room}>
          <LiveKitAuraBridge onUpdate={updateAura} />
        </RoomContext.Provider>
      )}
    </View>
  )
}
