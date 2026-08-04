package expo.modules.duixavatar

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DuixAvatarModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DuixAvatar")

    Function("getAvailability") {
      unavailableResult()
    }

    AsyncFunction("initializeAsync") {
      unavailableResult()
    }

    AsyncFunction("startSessionAsync") { _: String ->
      unavailableResult()
    }

    AsyncFunction("setSubtitleAsync") { _: String ->
      unavailableResult()
    }

    AsyncFunction("stopSessionAsync") {
      unavailableResult()
    }
  }

  private fun unavailableResult(): Map<String, Any> {
    return mapOf(
      "isAvailable" to false,
      "reason" to "DUIX SDK has not been linked into this Android build yet."
    )
  }
}
