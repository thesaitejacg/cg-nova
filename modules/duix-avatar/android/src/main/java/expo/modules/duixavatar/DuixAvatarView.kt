package expo.modules.duixavatar

import ai.guiji.duix.sdk.client.Callback
import ai.guiji.duix.sdk.client.Constant
import ai.guiji.duix.sdk.client.DUIX
import ai.guiji.duix.sdk.client.VirtualModelUtil
import ai.guiji.duix.sdk.client.loader.ModelInfo
import ai.guiji.duix.sdk.client.render.DUIXRenderer
import ai.guiji.duix.sdk.client.render.DUIXTextureView
import android.content.Context
import android.net.Uri
import android.opengl.GLSurfaceView
import android.view.ViewGroup
import android.widget.FrameLayout
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.Promise
import expo.modules.kotlin.views.ExpoView
import expo.modules.kotlin.viewevent.EventDispatcher
import java.io.File
import java.io.FileOutputStream

internal const val BASE_CONFIG_URL = "https://github.com/duixcom/Duix-Mobile/releases/download/v1.0.0/gj_dh_res.zip"
internal const val LEO_MODEL_URL = "https://github.com/duixcom/Duix-Mobile/releases/download/v2.0.1/Leo.zip"

class DuixAvatarView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  companion object {
    @Volatile var activeView: DuixAvatarView? = null
    @Volatile private var pendingInitializePromise: Promise? = null

    fun requestInitialize(promise: Promise) {
      val view = activeView
      if (view == null) {
        pendingInitializePromise = promise
      } else {
        view.initialize(promise)
      }
    }
  }

  private val textureView = DUIXTextureView(context)
  private val renderer = DUIXRenderer(context, textureView)
  private var duix: DUIX? = null
  private var isInitializing = false
  private var isReady = false
  private var initializePromise: Promise? = null
  private val onStatusChange by EventDispatcher<Map<String, Any>>()

  init {
    textureView.setEGLContextClientVersion(2)
    textureView.setEGLConfigChooser(8, 8, 8, 8, 16, 0)
    textureView.isOpaque = false
    textureView.setRenderer(renderer)
    textureView.renderMode = GLSurfaceView.RENDERMODE_WHEN_DIRTY
    addView(textureView, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    activeView = this
    pendingInitializePromise?.let {
      pendingInitializePromise = null
      initialize(it)
    }
  }

  override fun onDetachedFromWindow() {
    if (activeView === this) activeView = null
    dispose()
    super.onDetachedFromWindow()
  }

  fun initialize(promise: Promise) {
    if (isReady) {
      promise.resolve(mapOf("isAvailable" to true, "reason" to null))
      return
    }
    if (isInitializing) {
      promise.reject("ERR_DUIX_INITIALIZING", "DUIX is already initializing.", null)
      return
    }

    isInitializing = true
    initializePromise = promise
    prepareBaseConfig()
  }

  fun playBundledTestAudio(promise: Promise) {
    if (!isReady || duix == null) {
      promise.reject("ERR_DUIX_NOT_READY", "Wait for the DUIX avatar to finish initializing.", null)
      return
    }

    Thread {
      try {
        val audioFile = File(context.cacheDir, "duix-test-audio.wav")
        if (!audioFile.exists()) {
          context.assets.open("test-audio.wav").use { input ->
            FileOutputStream(audioFile).use { output -> input.copyTo(output) }
          }
        }
        duix?.playAudio(audioFile.absolutePath)
        promise.resolve(null)
      } catch (error: Exception) {
        promise.reject("ERR_DUIX_AUDIO", error.message ?: "Unable to play the test audio.", error)
      }
    }.start()
  }

  fun playAudioFile(uri: String, promise: Promise) {
    if (!isReady || duix == null) {
      promise.reject("ERR_DUIX_NOT_READY", "Wait for the DUIX avatar to finish initializing.", null)
      return
    }

    Thread {
      try {
        val audioPath = if (uri.startsWith("file://")) Uri.parse(uri).path ?: uri else uri
        duix?.playAudio(audioPath)
        promise.resolve(null)
      } catch (error: Exception) {
        promise.reject("ERR_DUIX_AUDIO", error.message ?: "Unable to play the coach audio.", error)
      }
    }.start()
  }

  fun stopAudio() {
    duix?.stopAudio()
    status("ready", null, "Leo is ready")
  }

  fun dispose() {
    isReady = false
    isInitializing = false
    duix?.release()
    duix = null
    initializePromise = null
  }

  private fun prepareBaseConfig() {
    if (VirtualModelUtil.checkBaseConfig(context)) {
      prepareModel()
      return
    }
    status("downloading-base", 0, "Downloading DUIX resources")
    VirtualModelUtil.baseConfigDownload(context, BASE_CONFIG_URL, callback("base") { prepareModel() })
  }

  private fun prepareModel() {
    if (VirtualModelUtil.checkModel(context, LEO_MODEL_URL)) {
      createDuix()
      return
    }
    status("downloading-model", 0, "Downloading Leo")
    VirtualModelUtil.modelDownload(context, LEO_MODEL_URL, callback("model") { createDuix() })
  }

  private fun callback(kind: String, onComplete: () -> Unit) = object : VirtualModelUtil.ModelDownloadCallback {
    override fun onDownloadProgress(url: String?, current: Long, total: Long) {
      status("downloading-$kind", percent(current, total), "Downloading ${if (kind == "base") "DUIX resources" else "Leo"}")
    }

    override fun onUnzipProgress(url: String?, current: Long, total: Long) {
      status("unzipping-$kind", percent(current, total), "Preparing ${if (kind == "base") "DUIX resources" else "Leo"}")
    }

    override fun onDownloadComplete(url: String?, dir: File?) {
      post { onComplete() }
    }

    override fun onDownloadFail(url: String?, code: Int, message: String?) {
      fail("DUIX download failed: ${message ?: "error $code"}")
    }
  }

  private fun createDuix() {
    status("initializing", null, "Starting Leo")
    duix = DUIX(context, LEO_MODEL_URL, renderer, Callback { event, message, info ->
      when (event) {
        Constant.CALLBACK_EVENT_INIT_READY -> {
          isInitializing = false
          isReady = true
          status("ready", null, "Leo is ready")
          initializePromise?.resolve(mapOf("isAvailable" to true, "reason" to null))
          initializePromise = null
        }
        Constant.CALLBACK_EVENT_INIT_ERROR -> fail(message ?: "DUIX initialization failed.")
        Constant.CALLBACK_EVENT_AUDIO_PLAY_START -> status("playing", null, "Leo is speaking")
        Constant.CALLBACK_EVENT_AUDIO_PLAY_END -> status("ready", null, "Leo is ready")
        Constant.CALLBACK_EVENT_AUDIO_PLAY_ERROR -> fail(message ?: "DUIX audio playback failed.")
      }
    })
    duix?.init()
  }

  private fun fail(message: String) {
    post {
      isInitializing = false
      isReady = false
      status("error", null, message)
      initializePromise?.reject("ERR_DUIX", message, null)
      initializePromise = null
    }
  }

  private fun status(stage: String, progress: Int?, message: String) {
    post {
      val payload = mutableMapOf<String, Any>("stage" to stage, "message" to message)
      if (progress != null) payload["progress"] = progress
      onStatusChange(payload)
    }
  }

  private fun percent(current: Long, total: Long): Int? =
    if (total > 0) ((current * 100) / total).toInt().coerceIn(0, 100) else null
}
