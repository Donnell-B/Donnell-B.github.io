import { ReactElement } from "react";
import { ClickActions } from "./ClickActions";
import { SocialLinkCardProps } from "./SocialLinkCardProps";

/*
 * The link cards shown on the home page.
 *
 * To add a card, define another SocialLinkCardProps object here, then add it
 * to the SocialLinks array in App.tsx (array order is display order).
 * For a social profile, build the object with socialProfile() so that hovering
 * shows the username.
 * Icons are inline SVGs from Bootstrap Icons (https://icons.getbootstrap.com).
 */

/** Builds a card that opens a social profile and shows its username on hover. */
function socialProfile(profile: {
  name: string;
  username: string;
  url: string;
  icon: ReactElement;
}): SocialLinkCardProps {
  return {
    name: profile.name,
    icon: profile.icon,
    SocialLink: profile.url,
    clickAction: ClickActions.openLink,
    ToolTip: profile.username,
  };
}

/** Opens my GitHub profile; the tooltip shows the username. */
export const GitHub = socialProfile({
  name: "GitHub",
  username: "Donnell-B",
  icon: (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        className="bi bi-github"
        viewBox="0 0 16 16"
        aria-hidden="true">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
      </svg>
    </>
  ),
  url: "https://www.github.com/Donnell-B",
});

/** Address used by the Email card. */
const email_addr = "hello@donnellb.dev";
/** Opens a new e-mail to me; the tooltip shows the address. */
export const Email: SocialLinkCardProps = {
  name: "E-mail",
  icon: (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        className="bi bi-at"
        viewBox="0 0 16 16"
        aria-hidden="true">
        <path d="M13.106 7.222c0-2.967-2.249-5.032-5.482-5.032-3.35 0-5.646 2.318-5.646 5.702 0 3.493 2.235 5.708 5.762 5.708.862 0 1.689-.123 2.304-.335v-.862c-.43.199-1.354.328-2.29.328-2.926 0-4.813-1.88-4.813-4.798 0-2.844 1.921-4.881 4.594-4.881 2.735 0 4.608 1.688 4.608 4.156 0 1.682-.554 2.769-1.416 2.769-.492 0-.772-.28-.772-.76V5.206H8.923v.834h-.11c-.266-.595-.881-.964-1.6-.964-1.4 0-2.378 1.162-2.378 2.823 0 1.737.957 2.906 2.379 2.906.8 0 1.415-.39 1.709-1.087h.11c.081.67.703 1.148 1.503 1.148 1.572 0 2.57-1.415 2.57-3.643zm-7.177.704c0-1.197.54-1.907 1.456-1.907.93 0 1.524.738 1.524 1.907S8.308 9.84 7.371 9.84c-.895 0-1.442-.725-1.442-1.914" />
      </svg>
    </>
  ),
  SocialLink: `mailto:${email_addr}`,
  clickAction: ClickActions.openLink,
  ToolTip: email_addr,
};

/** Placeholder until the projects section exists: a click only swaps the tooltip text. */
export const Projects: SocialLinkCardProps = {
  name: "Projects",
  icon: (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        className="bi bi-folder2-open"
        viewBox="0 0 16 16"
        aria-hidden="true">
        <path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7z" />
      </svg>
    </>
  ),
  clickAction: ClickActions.displayAltToolTip,
  ToolTip: "Coming Soon!",
  AltToolTip: "...2027 maybe?",
  unfinished: true,
};
