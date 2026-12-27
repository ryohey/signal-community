import { createLocalization } from "use-l10n"
import localization from "./localization"

export const { LocalizationContext, useLocalization } = createLocalization(
  localization,
  "en",
  [
    [/^en/, "en"],
    [/^fr/, "fr"],
    [/^ja/, "ja"],
    [/^sk/, "sk"],
    [/^zh-(Hant|TW|HK|MO)/, "zh-Hant"],
    [/^zh/, "zh-Hans"],
  ],
)
