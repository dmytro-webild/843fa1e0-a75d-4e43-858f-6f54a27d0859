import { lazy } from "react";
import HeroColumnGridModel from "@/components/sections/hero/HeroColumnGridModel";
import FeaturesModelFlightHydra from "@/components/sections/features/FeaturesModelFlightHydra";
import AboutIntroStatement from "@/components/sections/about/AboutIntroStatement";
import ProcessDottedSteps from "@/components/sections/features/ProcessDottedSteps";
import TestimonialDeepCoverflow from "@/components/sections/testimonial/TestimonialDeepCoverflow";
import FaqGlyphRows from "@/components/sections/faq/FaqGlyphRows";
import ContactVisitColumns from "@/components/sections/contact/ContactVisitColumns";
import LoaderHairlineColumnsMedia from "@/components/loaders/LoaderHairlineColumnsMedia";

const Custom3d = lazy(() => import("@/components/custom/Custom3d").then((m) => ({ default: m.Custom3d })));

export default function HomePage() {
  return (
    <>
      <LoaderHairlineColumnsMedia
        brand="Nationwide Assets & Recovery LLC"
      />

      <div id="hero" data-webild-section="HeroColumnGridModel" data-webild-section-id="HeroColumnGridModel-1" data-section="hero" data-scene>
        <HeroColumnGridModel
          title="Sell your house as-is for cash"
          description="We buy houses as-is for cash, including foreclosure, probate, or major repairs, closing on your schedule."
          primaryButton={{
            text: "Request an offer",
            href: "#contact-visit-columns"
          }}
          imageSrc="https://img.b2bpic.net/free-photo/blue-paper-house-model-with-wooden-blocks-coins-white-wooden-backdrop_23-2148038648.jpg"
          imageAlt="house model with coins on table"
          introDelay={1.7}
          cellLabels={[
            "Any Condition",
            "Direct Buyer"
          ]}
          media="model"
          modelNode={<Custom3d />}
        />
      </div>

      <div id="flight" data-webild-section="FeaturesModelFlightHydra" data-webild-section-id="FeaturesModelFlightHydra-1" data-section="flight">
        <FeaturesModelFlightHydra
          ariaLabel="Situations we buy"
          items={[
            {
              side: "right",
              label: "Foreclosure",
              title: "Sell before the bank acts.",
              description: "Move past foreclosure or pre-foreclosure before the bank takes action, skipping lender delays.",
              pose: {
                ry: -45,
                rx: 6,
                scale: 0.88
              }
            },
            {
              label: "Any condition",
              title: "Probate, moves, or repairs.",
              description: "Settle inherited estates, relocate, or sell a distressed house as-is with no upkeep or showings.",
              pose: {
                ry: -135,
                rx: 10,
                scale: 0.88
              }
            }
          ]}
        />
      </div>

      <div id="about" data-webild-section="AboutIntroStatement" data-webild-section-id="AboutIntroStatement-1" data-section="about">
        <AboutIntroStatement
          label="About us"
          title="Nationwide Assets & Recovery LLC delivers straightforward sales when timing matters, working directly with homeowners in pre-foreclosure, probate, or tough spots for a respectful, fast sale without agents, repairs, or delays."
          button={{
            text: "Contact our team",
            href: "#contact-visit-columns"
          }}
          imageSrc="https://img.b2bpic.net/free-photo/aerial-view-luxury-waterfront-homes-tennis-courts-gold-coast_1308-190426.jpg"
          imageAlt="Aerial View of Luxury Waterfront Homes and Tennis Courts in Gold Coast"
        />
      </div>

      <div id="process" data-webild-section="ProcessDottedSteps" data-webild-section-id="ProcessDottedSteps-1" data-section="process">
        <ProcessDottedSteps
          tag="How it works"
          title="From first call to cash in hand"
          description="Our buying process removes the guesswork so you know where things stand at every step."
          items={[
            {
              title: "Share property details",
              description: [
                "Tell us about the house and your timeline by phone or through the inquiry form.",
                "We review foreclosure, probate, inheritance, and distressed properties without judgment."
              ],
              imageSrc: "https://img.b2bpic.net/free-photo/close-up-person-s-hand-typing-laptop-with-calculator-coffee-cup-spiral-notepad-with-pencil-wooden-desk_23-2148038656.jpg",
              imageAlt: "Close-up of a person's hand typing on laptop with calculator; coffee cup and spiral notepad with pencil on wooden desk"
            },
            {
              title: "Quick walkthrough",
              description: "We view the property once to understand its condition and your needs. No open houses, staging, or repeated buyer tours required.",
              imageSrc: "https://img.b2bpic.net/free-photo/low-angle-architectural-structure-city_23-2148798659.jpg",
              imageAlt: "Low angle of architectural structure in the city"
            },
            {
              title: "Receive cash offer",
              description: [
                "Receive a clear, no-obligation cash offer within days based on current market data.",
                "There are no hidden fees or surprise deductions when you review the terms."
              ],
              imageSrc: "https://img.b2bpic.net/free-photo/house-besides-measure-tape-stacked-coins-key-blueprint_23-2147863920.jpg",
              imageAlt: "House besides measure tape, stacked coins and key on blueprint"
            },
            {
              title: "Skip all repairs",
              description: "Sell your house 100% as-is without fixing roofs, painting walls, cleaning out rooms, or hauling anything away.",
              imageSrc: "https://img.b2bpic.net/free-photo/view-steel-hammer-with-other-construction-elements-tools_23-2150576378.jpg",
              imageAlt: "View of steel hammer with other construction elements and tools"
            },
            {
              title: "Pick closing date",
              description: [
                "Close in as little as 7-14 days, or choose a later date if you need extra time to relocate.",
                "We coordinate paperwork with the title company around your schedule."
              ],
              imageSrc: "https://img.b2bpic.net/free-photo/closeup-contract-table-couple-taking-mortgage-loan_1163-4194.jpg",
              imageAlt: "Closeup of contract on the table, couple taking mortgage loan"
            },
            {
              title: "Move forward",
              description: "Collect your cash at closing, hand over the keys, and start your next chapter with peace of mind.",
              imageSrc: "https://img.b2bpic.net/free-photo/hand-with-key-sky-background_1204-59.jpg",
              imageAlt: "Hand with a key in a sky background"
            }
          ]}
        />
      </div>

      <div id="testimonial" data-webild-section="TestimonialDeepCoverflow" data-webild-section-id="TestimonialDeepCoverflow-1" data-section="testimonial">
        <TestimonialDeepCoverflow
          title="What sellers say after closing"
          description="Real feedback from owners who needed a quick, reliable exit from tough situations."
          items={[
            {
              name: "Leah Hughes",
              role: "Property owner",
              quote: "They made a stressful foreclosure timeline manageable and closed in just 10 days.",
              imageSrc: "https://img.b2bpic.net/free-photo/close-up-smiley-woman-holding-keys_23-2148819899.jpg",
              imageAlt: "Close-up smiley woman holding keys"
            },
            {
              name: "Owen Murphy",
              role: "Estate executor",
              quote: "After inheriting my father's house, I needed a fair sale without taking on major repairs. They handled it quickly.",
              imageSrc: "https://img.b2bpic.net/free-photo/medium-shot-smiley-man-reading-couch_23-2148334744.jpg",
              imageAlt: "Medium shot smiley man reading on the couch"
            },
            {
              name: "Molly Bennett",
              role: "Downsizing seller",
              quote: "No listing fees, no open houses, and no surprises at closing.",
              imageSrc: "https://img.b2bpic.net/free-photo/charming-woman-with-short-modern-hairstyle-glasses-stylish-light-jacket-looking-into-camera-isolated-pink-background_197531-28218.jpg",
              imageAlt: "Charming woman with short modern hairstyle and glasses in stylish light jacket looking into camera on isolated pink background"
            },
            {
              name: "Nathan Barnes",
              role: "Relocating homeowner",
              quote: "A job move gave me almost no time to sell. They worked around my departure date.",
              imageSrc: "https://img.b2bpic.net/free-photo/real-estate-agent-showing-new-house-key_93675-133919.jpg",
              imageAlt: "Real estate agent showing new house key"
            },
            {
              name: "Katie Foster",
              role: "Homeowner",
              quote: "I was hesitant to sell as-is, but they were honest and clear from the walkthrough to closing day.",
              imageSrc: "https://img.b2bpic.net/free-photo/young-asian-woman-denim-jacket-browsing-smartphone-sofa_1308-189090.jpg",
              imageAlt: "Young Asian Woman in Denim Jacket Browsing Smartphone on Sofa"
            }
          ]}
        />
      </div>

      <div id="faq" data-webild-section="FaqGlyphRows" data-webild-section-id="FaqGlyphRows-1" data-section="faq">
        <FaqGlyphRows
          label="FAQ"
          title="Before you ask for an offer"
          description="Clear answers about how our direct cash buying process works."
          button={{
            text: "Contact us",
            href: "#contact-visit-columns"
          }}
          items={[
            {
              title: "Are you real estate agents?",
              description: "No. We are direct cash buyers. We do not list your house on the market, so there are no agent commissions."
            },
            {
              title: "Is there a fee to get an offer?",
              description: "No. Requesting a cash offer is free and carries no obligation to sell."
            },
            {
              title: "Do I need to repair or clean the house?",
              description: "No. We buy properties in any condition, including heavily distressed homes, and handle all cleanup and repairs after closing."
            },
            {
              title: "How do you calculate your offer?",
              description: "We look at local market values, the current condition of the property, and the cost of needed repairs to make a fair cash offer."
            },
            {
              title: "How quickly can we close the sale?",
              description: "Most sales close in 7-14 days once you accept our written offer. If you need extra time to relocate or handle personal matters, we can schedule a later closing date that works for you."
            },
            {
              title: "What if I inherited a property or face foreclosure?",
              description: "We buy probate properties, inherited homes, and houses in pre-foreclosure or foreclosure. Send us the details through our contact form so we can review your situation and talk through your options."
            }
          ]}
        />
      </div>

      <div id="contact-visit-columns" data-webild-section="ContactVisitColumns" data-webild-section-id="ContactVisitColumns-1" data-section="contact-visit-columns">
        <ContactVisitColumns
          label="Contact us"
          title="Tell us about your property"
          openTitle="Direct contact"
          findLabel="Service area"
          callLabel="Call us"
          writeLabel="Email us"
          nameLabel="Your name"
          emailLabel="Email address"
          dayLabel="Day"
          timeLabel="Time"
          messageLabel="Your property and situation"
          submitText="Request cash offer"
          sentText="Thanks, we will be in touch."
          sendingText="Sending..."
          errorText="Message not sent. Try again."
          address=""
          phone=""
          email=""
          hours={[]}
          askTime={false}
        />
      </div>
    </>
  );
}
