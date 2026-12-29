import "./App.css";
import { SocialLinkCard } from "./Components/SocialLinkCard";
import { Page } from "./Components/Page";
import { Email, Projects, GitHub } from "./Components/SocialLinks";

/** Link cards to show, in display order. Cards are defined in Components/SocialLinks.tsx. */
const SocialLinks = [GitHub, Email, Projects];

/** The home page: my name on the horizon, a status message, and the link cards. */
function App() {
  return (
    <Page title="DonnellB" titleSuffix=".dev">
      <p className="message">I'm still working on some things...</p>
      <div className="connections">
        {SocialLinks.map((connection) => (
          <SocialLinkCard {...connection} key={connection.name} />
        ))}
      </div>
    </Page>
  );
}

export default App;
