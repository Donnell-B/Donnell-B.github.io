import { useState } from "react";
import { Tooltip } from "react-tooltip";
import { ClickActions } from "./ClickActions";
import { SocialLinkCardProps } from "./SocialLinkCardProps";

/** Opens a URL in a new tab without sending a referrer. */
const openLink = (url: string) => {
  window.open(url, "_blank", "noreferrer");
};
/** Copies text to the visitor's clipboard. */
const copyLink = (clipboardText: string) => {
  navigator.clipboard.writeText(clipboardText);
};

/**
 * One clickable link card: an icon with a label, and an optional tooltip.
 *
 * What a click does depends on `clickAction` (see {@link ClickActions}).
 * Tooltip changes from a click last 2 seconds, then revert to `ToolTip`.
 */
export function SocialLinkCard({
  name,
  ToolTip,
  clickAction,
  clipboardCopyText,
  SocialLink,
  icon,
  AltToolTip,
}: SocialLinkCardProps) {
  const [currentToolTipText, updateToolTipText] = useState(ToolTip);

  /** Show `altText` as the tooltip for 2 seconds. Needs `ToolTip` to be set. */
  function changeToolTip(altText: string) {
    if (altText == undefined) return;
    if (ToolTip == undefined) return;
    updateToolTipText(altText);
    setTimeout(() => {
      updateToolTipText(ToolTip);
    }, 2000);
  }

  /** Copy `textToCopy`, then flash `altText` in the tooltip. */
  function copyAndChangeToolTip(altText: string, textToCopy: string) {
    if (ToolTip == undefined) return;
    copyLink(textToCopy);
    changeToolTip(altText);
  }

  /** The react-tooltip element, attached to this card by its `id`. */
  function generateToolTip() {
    return (
      <Tooltip
        anchorSelect={"#" + name}
        content={currentToolTipText}
        className="tooltip"
      />
    );
  }

  return (
    <>
      <a
        id={name}
        onClickCapture={() => {
          switch (clickAction) {
            case ClickActions.copyTextToClipboard:
              return copyAndChangeToolTip("Copied!", clipboardCopyText ?? "");
            case ClickActions.openLink:
              return openLink(SocialLink ?? ".");
            case ClickActions.displayAltToolTip:
              return changeToolTip(AltToolTip ?? "");

            default:
            case ClickActions.None:
              return function empty() {};
          }
        }}
        style={{ cursor: "pointer" }}>
        <div className="connectionIcon">
          {icon}
          {name}
        </div>
      </a>
      {ToolTip != undefined ? generateToolTip() : <></>}
    </>
  );
}
