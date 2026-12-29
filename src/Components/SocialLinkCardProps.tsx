import { ReactElement } from "react";
import { ClickActions } from "./ClickActions";

/**
 * Settings for one link card on the home page.
 *
 * Cards are defined in `SocialLinks.tsx` and rendered by `SocialLinkCard`.
 */
export type SocialLinkCardProps = {
  /**
   * Label shown under the icon. Also used as the card's HTML `id`, which
   * anchors its tooltip, so it must be unique and contain no spaces.
   */
  name: string;
  /** Tooltip shown on hover. Leave out for no tooltip. */
  ToolTip?: string;
  /** Tooltip shown for 2 seconds after a click, with `ClickActions.displayAltToolTip`. */
  AltToolTip?: string;
  /** URL opened by `ClickActions.openLink`, e.g. `https://...` or `mailto:...`. */
  SocialLink?: string;
  /** What a click does. */
  clickAction: ClickActions;
  /** Text copied by `ClickActions.copyTextToClipboard`. */
  clipboardCopyText?: string;
  /** Icon shown above the label, usually an inline Bootstrap Icons SVG. */
  icon: ReactElement;
  /** Draws the card as a dashed outline, for something that isn't built yet. */
  unfinished?: boolean;
};
