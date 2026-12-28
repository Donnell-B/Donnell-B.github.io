import "./App.css";
import { SocialLinkCard } from "./Components/SocialLinkCard";
import { Clock } from "./Components/Clock";
import { Email, Projects, GitHub } from "./Components/SocialLinks";

/** Link cards to show, in display order. Cards are defined in Components/SocialLinks.tsx. */
const SocialLinks = [GitHub, Email, Projects];

/** The whole page: the clock above a name card holding a status message and the link cards. */
function App() {
  return (
    <>
      <Clock />

      <div className="card rounded-lg">
        <div>
          <span className="name">DonnellB</span>
          <span className="domain">.dev</span>
        </div>
        <div className="message">I'm still working on some things...</div>
        <div className="connections">
          {SocialLinks.map((connection, index) => (
            <SocialLinkCard {...connection} key={index} />
          ))}
        </div>
      </div>
    </>
  );
}

export default App;
