import { Outlet } from "react-router-dom";
import NavbarBoxLinks from "@/components/navbars/NavbarBoxLinks";
import FooterLimeWordmark from "@/components/sections/footer/FooterLimeWordmark";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="default" data-card="default" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarBoxLinks
          brand="Nationwide Assets & Recovery LLC"
          navItems={[
            {
              name: "Situations",
              href: "#flight"
            },
            {
              name: "About",
              href: "#about"
            },
            {
              name: "Recovery",
              href: "#recovery"
            },
            {
              name: "Process",
              href: "#process"
            },
            {
              name: "FAQ",
              href: "#faq"
            }
          ]}
          primaryButton={{
            text: "Get Started",
            href: "#contact-visit-columns"
          }}
          introDelay={1.7}
          logoSrc="https://storage.googleapis.com/webild/users/user_3O7nzKVGkNLpme8GXtMH6Mtqu5i/uploaded-1798656127441-s13q9m4o.png"
        />
      </header>
      <main className="flex-grow" data-button="default" data-card="default" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer">
        <FooterLimeWordmark
          description="Need a cash offer for a distressed property, or want help reclaiming unclaimed funds and tax sale or foreclosure overages? Reach out to our team."
          primaryButton={{
            text: "Send us a message",
            href: "#contact-visit-columns"
          }}
          columns={[
            {
              title: "Company",
              links: [
                {
                  text: "Home",
                  href: "#hero"
                },
                {
                  text: "Situations",
                  href: "#flight"
                },
                {
                  text: "About us",
                  href: "#about"
                },
                {
                  text: "Recovery",
                  href: "#recovery"
                },
                {
                  text: "How it works",
                  href: "#process"
                },
                {
                  text: "Testimonials",
                  href: "#testimonial"
                },
                {
                  text: "FAQ",
                  href: "#faq"
                },
                {
                  text: "Contact",
                  href: "#contact-visit-columns"
                }
              ]
            },
            {
              title: "Resources",
              links: [
                {
                  text: "Privacy policy",
                  href: "#"
                },
                {
                  text: "Terms of service",
                  href: "#"
                },
                {
                  text: "Request an offer",
                  href: "#contact-visit-columns"
                },
                {
                  text: "Ask about recovery",
                  href: "#recovery"
                }
              ]
            }
          ]}
          wordmark="Nationwide Assets & Recovery LLC"
          city="United States (ET)"
          timeZone="America/New_York"
          copyright="© 2026 Nationwide Assets & Recovery LLC. All rights reserved."
          logoSrc="https://storage.googleapis.com/webild/users/user_3O7nzKVGkNLpme8GXtMH6Mtqu5i/uploaded-1798656127441-s13q9m4o.png"
        />
      </footer>
    </div>
  );
}
