import { useState } from "react";
import Button from "../ui/Button";
import Popup from "../ui/Popup";

function Footer() {
  const [privacyPopup, setPrivacyPopup] = useState<boolean>(false);
  const [termService, setTermService] = useState<boolean>(false);
  const [lang, setLang] = useState<string>("en");

  return (
    <footer
      aria-label="Footer"
      className="z-50 border-t-2 border-main-text bg-content-bg px-4 py-3 lg:px-10 left-0 right-0"
    >
      <div className="flex gap-12">
        <span>
          TRANS
          <br />
          CEND
        </span>

        <div>
          <div className="flex flex-col gap-3 md:w-48 label-text">Legal</div>
          <div>
            <Button onClick={() => setPrivacyPopup(true)}>Privacy Policy</Button>
            {privacyPopup && (
              <Popup title="Privacy Policy" onClose={() => setPrivacyPopup(false)}>
                <div className="flex flex-col gap-4 text-sm">
                  <section>
                    <h3 className="font-bold uppercase">What we store</h3>
                    <p>
                      Your email, username, password (stored only as a salted hash), bio, favourite
                      sports, the sessions you host or join, your friends list and the messages you
                      send in session chats.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Why we store it</h3>
                    <p>
                      To log you in, show your profile, let people find sessions and talk to each
                      other. We do not sell data and we do not show ads.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Where it lives</h3>
                    <p>
                      In the project database on our server. Passwords are never saved in plain
                      text. Connections use HTTPS.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Cookies</h3>
                    <p>
                      One session cookie that keeps you logged in. No tracking or advertising
                      cookies.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Your rights</h3>
                    <p>
                      You can edit your profile, export your data and delete your account at any
                      time. Deleting your account removes your profile, sessions you host and your
                      messages.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Contact</h3>
                    <p>Ask any of the four project members. We answer within a few days.</p>
                  </section>
                </div>
              </Popup>
            )}
          </div>

          <div>
            <Button onClick={() => setTermService(true)}>Terms of Service</Button>
            {termService && (
              <Popup title="Terms of Service" onClose={() => setTermService(false)}>
                <div className="flex flex-col gap-4 text-sm">
                  <p className="text-xs uppercase opacity-70">
                    Last updated 08.10.2026 · Demo text for the 42 project
                  </p>

                  <section>
                    <h3 className="font-bold uppercase">Free to use</h3>
                    <p>
                      Transcend is free. There are no tickets and no fees. Sessions are organised by
                      community members, not by us.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Be kind</h3>
                    <p>
                      Treat people with respect. No harassment, hate or spam. We may remove content
                      or accounts that break this rule.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Your safety</h3>
                    <p>
                      Sports carry risk. Join sessions that match your level, tell someone where you
                      are going and use your own judgement. Hosts are responsible for the sessions
                      they create.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Your content</h3>
                    <p>
                      You own what you post. By posting you allow us to show it to other users of
                      the app.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">No warranty</h3>
                    <p>
                      This is a student project. We provide it as is, without guarantees, and
                      sessions may change or be cancelled by their hosts.
                    </p>
                  </section>

                  <section>
                    <h3 className="font-bold uppercase">Changes</h3>
                    <p>We may update these terms. The date at the top shows the latest version.</p>
                  </section>
                </div>
              </Popup>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 md:w-48">
          <label htmlFor="language" className="label-text">
            Language
          </label>
          <select
            id="language"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="border-2 border-main-text bg-content-bg px-3 py-2 text-button font-mono"
          >
            <option value="en">🌐 EN</option>
            <option value="fi">🌐 FI</option>
          </select>
        </div>
      </div>
      <hr className="w-full border-main-text border-dashed" />

      <div className="text-xs opacity-60">
        MADE IN HELSINKI BY FOUR PEOPLE WHO MOSTLY SPEAK C - 42 TRANSCENDENCE
      </div>
    </footer>
  );
}

export default Footer;
