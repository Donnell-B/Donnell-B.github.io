/**
 * What happens when a visitor clicks a link card.
 *
 * Each action reads a different field of {@link SocialLinkCardProps}.
 */
export enum ClickActions {
  /** Open `SocialLink` in a new tab. */
  openLink,
  /** Copy `clipboardCopyText` to the clipboard and show "Copied!" for 2 seconds. */
  copyTextToClipboard,
  /** Show `AltToolTip` in place of `ToolTip` for 2 seconds. */
  displayAltToolTip,
  /** Do nothing. */
  None,
}
