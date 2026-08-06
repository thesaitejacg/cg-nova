package expo.modules.duixavatar

import ai.guiji.duix.sdk.client.VirtualModelUtil
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DuixAvatarModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DuixAvatar")

    Events("onStatusChange")

    Function("getAvailability") {
      mapOf("isAvailable" to true, "reason" to null)
    }

    Function("isModelDownloaded") {
      appContext.reactContext?.let {
        VirtualModelUtil.checkBaseConfig(it) && VirtualModelUtil.checkModel(it, LEO_MODEL_URL)
      } ?: false
    }

    AsyncFunction("initializeAsync") { promise: Promise ->
      DuixAvatarView.requestInitialize(promise)
    }

    AsyncFunction("playBundledTestAudioAsync") { promise: Promise ->
      val view = DuixAvatarView.activeView
      if (view == null) {
        promise.reject("ERR_DUIX_VIEW", "The DUIX avatar view is not mounted.", null)
      } else {
        view.playBundledTestAudio(promise)
      }
    }

    AsyncFunction("playAudioFileAsync") { uri: String, promise: Promise ->
      val view = DuixAvatarView.activeView
      if (view == null) {
        promise.reject("ERR_DUIX_VIEW", "The DUIX avatar view is not mounted.", null)
      } else {
        view.playAudioFile(uri, promise)
      }
    }

    AsyncFunction("stopAudioAsync") { promise: Promise ->
      DuixAvatarView.activeView?.stopAudio()
      promise.resolve(null)
    }

    AsyncFunction("disposeAsync") { promise: Promise ->
      DuixAvatarView.activeView?.dispose()
      promise.resolve(null)
    }

    View(DuixAvatarView::class) {
      Events("onStatusChange")
    }
  }
}
