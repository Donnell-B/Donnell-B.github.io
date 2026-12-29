import { useState } from "react";
import { Tooltip } from "react-tooltip";
import { ClickActions } from "./ClickActions";
import { SocialLinkCardProps } from "./SocialLinkCardProps";

/** Copies text to the visitor's clipboard. */
const copyLink = (clipboardText: string) => {
  navigator.clipboard.writeText(clipboardText);
};

/**
 * One link card: an arch with an icon, a label and an optional tooltip.
 * It is a real link when it opens something, and a button otherwise, so both
 * work from the keyboard.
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
  unfinished,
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

  const className = unfinished ? "connection unfinished" : "connection";
  const isWebPage = SocialLink?.startsWith("http");

  return (
    <>
      {clickAction === ClickActions.openLink ? (
        <a
          id={name}
          className={className}
          href={SocialLink}
          // Web pages open in a new tab; mailto: links open the mail app.
          target={isWebPage ? "_blank" : undefined}
          rel="noreferrer">
          {icon}
          {name}
        </a>
      ) : (
        <button
          type="button"
          id={name}
          className={className}
          onClick={() => {
            if (clickAction === ClickActions.copyTextToClipboard)
              copyAndChangeToolTip("Copied!", clipboardCopyText ?? "");
            if (clickAction === ClickActions.displayAltToolTip)
              changeToolTip(AltToolTip ?? "");
          }}>
          {icon}
          {name}
        </button>
      )}
      {ToolTip != undefined ? generateToolTip() : <></>}
    </>
  );
}
