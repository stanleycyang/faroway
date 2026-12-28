import type { Metadata } from "next";
import Link from "next/link";
import { AFFILIATE_DISCLOSURE_FULL } from "@faroway/constants";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service, financial information disclaimers, and affiliate disclosures for Faroway.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Header />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-24">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <article className="prose prose-lg prose-gray prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary-700 hover:prose-a:text-primary-800 prose-a:underline-offset-2">
            <h1 className="font-editorial">Terms of Service</h1>
            <p className="text-slate-600">Effective: December 28, 2026</p>

            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing or using Faroway (the website at faroway.ai and the
              Faroway mobile application, collectively the
              &ldquo;Service&rdquo;), you agree to be bound by these Terms of
              Service (&ldquo;Terms&rdquo;). If you do not agree to all of these
              Terms, do not access or use the Service. These Terms constitute a
              legally binding agreement between you and Faroway
              (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;).
            </p>

            <h2>2. Description of Service</h2>
            <p>
              Faroway is an independent travel finance publication and free
              calculator platform offering the Wallet X-Ray Annual Fee Auditor,
              2027 Welcome Bonus Radar, Free Hotel Nights &amp; Travel Card
              Calculator, editorial credit card and travel guides, and companion
              mobile tools. Our core web calculators and guides are provided
              free of charge with no account or bank login required.
            </p>

            <h3>2.1 FTC Affiliate &amp; Financial Publisher Disclosure</h3>
            <p>
              <strong>
                {AFFILIATE_DISCLOSURE_FULL} When you click links to third-party
                credit card issuers, points software, travel money providers, or
                travel booking partners (such as stays, tours, activities,
                flights, car rentals, or eSIMs) and apply, subscribe, or book,
                we may earn a referral commission from the partner or affiliate
                network at no extra cost to you.
              </strong>
            </p>
            <p>
              This compensation helps keep Faroway&apos;s calculators and guides
              free. All financial terms, APRs, welcome offers, partner prices,
              availability, and policies are set solely by the third-party
              issuer or provider. In accordance with U.S. Federal Trade
              Commission (FTC) Endorsement Guides (16 CFR Part 255) and
              applicable advertising disclosure laws, we disclose that:
            </p>
            <ul>
              <li>
                Links to credit card issuers, financial/points tools (including
                CJ Affiliate, CardRatings, FlexOffers, Impact, Partnerize,
                Seats.aero, Point.me, CardPointers, and Wise), and travel
                booking providers (including Viator, GetYourGuide, Klook,
                Tripadvisor, Stay22, Booking.com, Expedia, Hostelworld, Duffel,
                Skyscanner, Travelpayouts, DiscoverCars, OpenTable, SafetyWing,
                Airalo, iVisa, and other participating partners) may be
                affiliate or referral links.
              </li>
              <li>
                We may receive compensation when you apply for a financial
                product, subscribe to a companion tool, or complete a booking
                through these links.
              </li>
              <li>
                Calculator rankings, Keep-vs-Cancel annual fee verdicts, and
                Apply-or-Wait bonus benchmarks are computed deterministically
                from published card rules and your inputs—never altered by
                advertiser payouts.
              </li>
              <li>
                Read our full{" "}
                <Link href="/disclosure">
                  Editorial Policy &amp; Advertiser Disclosure
                </Link>{" "}
                for additional methodology details.
              </li>
            </ul>

            <h2>3. User Accounts</h2>
            <p>
              You may browse destination guides, use our travel tools, and draft
              trip details without an account. To generate AI itineraries, save
              trips, sync across devices, and access personalized features, you
              must create a free account using email or third-party OAuth
              providers (Apple Sign-In, Google Sign-In). By creating an account,
              you agree to:
            </p>
            <ul>
              <li>Provide accurate and complete information.</li>
              <li>
                Maintain the security and confidentiality of your login
                credentials.
              </li>
              <li>
                Notify us promptly if you suspect unauthorized access to your
                account.
              </li>
              <li>
                Accept responsibility for all activity that occurs under your
                account.
              </li>
            </ul>
            <p>
              You must be at least 13 years old (or the minimum age of digital
              consent in your jurisdiction) to create an account. If you are
              between 13 and 18, you represent that your parent or legal
              guardian has reviewed and agreed to these Terms on your behalf.
            </p>

            <h2>4. Acceptable Use</h2>
            <p>
              You agree to use Faroway for lawful, personal, non-commercial
              purposes only. You may not:
            </p>
            <ul>
              <li>
                Use automated bots, scrapers, or other tools to extract data
                from the Service.
              </li>
              <li>
                Reverse engineer, decompile, or disassemble the Service or its
                underlying technology.
              </li>
              <li>
                Attempt to gain unauthorized access to our systems, servers, or
                networks.
              </li>
              <li>
                Use the Service to generate spam, phishing content, or other
                harmful material.
              </li>
              <li>
                Impersonate another person or misrepresent your affiliation with
                any entity.
              </li>
              <li>
                Interfere with, disrupt, or place an undue burden on the Service
                or its infrastructure.
              </li>
              <li>
                Reproduce, redistribute, or commercially exploit any content
                generated by the Service without our prior written consent.
              </li>
              <li>
                Use the Service to facilitate any illegal activity, including
                but not limited to fraud, money laundering, or trafficking.
              </li>
            </ul>

            <h2>
              5. Financial Information, Calculators &amp; Editorial Content
            </h2>
            <p>
              All credit card comparisons, Wallet X-Ray annual fee audits,
              welcome bonus benchmarks, point valuations, articles, and any
              AI-assisted travel content on Faroway are provided strictly for{" "}
              <strong>informational and educational purposes only</strong>. You
              acknowledge and agree that:
            </p>
            <ul>
              <li>
                <strong>Not Financial, Legal, or Tax Advice:</strong> Faroway is
                not a bank, credit card issuer, credit bureau, registered
                investment advisor, CPA, or law firm. Nothing on the Service
                constitutes personalized financial, credit, investment, legal,
                or tax advice.
              </li>
              <li>
                <strong>No Issuer Endorsement or Approval Guarantee:</strong>{" "}
                Opinions, point valuations, and calculator verdicts are ours
                alone and are not provided, reviewed, approved, or endorsed by
                any bank, credit card issuer, airline, or hotel chain. We do not
                guarantee credit card approval, specific credit limits, APRs, or
                welcome-bonus eligibility.
              </li>
              <li>
                <strong>Issuer Terms Always Control:</strong> Annual fees,
                statement credits, bonus ranges, earn multipliers, APRs, and
                loyalty award charts change frequently without notice. You are
                solely responsible for verifying live terms, rates, and fees
                directly on the card issuer&apos;s or travel provider&apos;s
                official website before applying, downgrading, cancelling, or
                booking.
              </li>
              <li>
                <strong>No Warranties on Estimates or AI Output:</strong>{" "}
                Calculator models use conservative baseline valuations and
                estimates; any AI-assisted travel content may contain errors or
                outdated details. All content is provided &ldquo;as is&rdquo;
                without warranties of any kind, express or implied.
              </li>
            </ul>

            <h2>6. Bookings &amp; Third-Party Services</h2>
            <p>
              Faroway is{" "}
              <strong>
                not a travel agency, tour operator, or booking platform
              </strong>
              . We act solely as an affiliate and referral service, connecting
              you with independent third-party booking providers.
            </p>
            <ul>
              <li>
                <strong>
                  Your contract is with the provider, not with us.
                </strong>{" "}
                All bookings, purchases, and transactions are between you and
                the third-party provider (e.g., Viator, GetYourGuide, Stay22,
                Booking.com, Duffel, Travelpayouts, SafetyWing, Airalo, or other
                participating providers).
              </li>
              <li>
                All bookings are subject to the respective provider&apos;s own
                terms of service, cancellation policies, and privacy policies.
              </li>
              <li>
                Pricing, availability, cancellation terms, and refund policies
                are determined entirely by the third-party provider and may
                change without notice.
              </li>
              <li>
                Faroway has no control over, and assumes no responsibility for,
                the products, services, content, or practices of any third-party
                provider.
              </li>
              <li>
                Any disputes, claims, or issues regarding bookings (including
                cancellations, refunds, quality of service, or overbooking) must
                be directed to the relevant third-party provider.
              </li>
              <li>
                We are not liable for any loss, damage, or inconvenience arising
                from your interaction with third-party providers.
              </li>
              <li>
                Links to third-party services do not constitute endorsement,
                sponsorship, or recommendation beyond the editorial, calculator,
                or itinerary context.
              </li>
            </ul>

            <h3>6.1 Google Maps &amp; Places</h3>
            <p>
              Faroway integrates Google Maps Platform and Google Places APIs to
              power destination autocomplete and live venue details. By using
              those features within the Service, you agree to be bound by the{" "}
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Maps / Google Earth Additional Terms of Service
              </a>{" "}
              and acknowledge the{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Privacy Policy
              </a>
              . Itinerary map previews may also display map tiles attributed to{" "}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
              >
                OpenStreetMap
              </a>{" "}
              contributors.
            </p>

            <h2>7. Intellectual Property</h2>
            <p>
              The Service, including its design, code, AI models, algorithms,
              branding, logos, and all associated intellectual property, is
              owned by Faroway and protected by copyright, trademark, and other
              intellectual property laws. You may not copy, modify, distribute,
              or create derivative works from the Service without our prior
              written consent.
            </p>
            <p>
              You retain ownership of any personal content you create within the
              Service (e.g., trip notes, custom modifications). By using the
              Service, you grant us a non-exclusive, worldwide, royalty-free
              license to use anonymized and aggregated usage data to improve and
              develop our services.
            </p>

            <h2>8. User Content</h2>
            <p>
              If you share trips publicly, leave reviews, or submit any other
              content to the Service (&ldquo;User Content&rdquo;), you grant us
              a non-exclusive, worldwide, royalty-free, sublicensable license to
              use, display, reproduce, and distribute that content in connection
              with the Service. You represent that you have the right to grant
              this license and that your User Content does not violate any
              third-party rights.
            </p>
            <p>
              We reserve the right to remove any User Content that violates
              these Terms or is otherwise objectionable at our sole discretion.
            </p>

            <h2>9. Mobile Application Terms</h2>
            <p>
              If you download and use the Faroway mobile application, the
              following additional terms apply:
            </p>
            <ul>
              <li>
                The app is licensed to you, not sold. This license is
                non-transferable and limited to devices you own or control, as
                permitted by the applicable app store&apos;s usage rules.
              </li>
              <li>
                Your use of the app is also subject to the terms of the platform
                from which you downloaded it (Apple App Store or Google Play
                Store).
              </li>
              <li>
                Apple Inc. and Google LLC are not parties to these Terms and
                have no obligation to furnish any maintenance, support, or
                warranty for the app. To the maximum extent permitted by
                applicable law, Apple and Google have no warranty obligation
                with respect to the app.
              </li>
              <li>
                Faroway (and not Apple or Google) is solely responsible for
                addressing any claims by you or any third party relating to the
                app or your possession and use of it, including product
                liability claims, any claim that the app fails to conform to
                applicable legal or regulatory requirements, and claims arising
                under consumer protection, privacy, or similar legislation.
              </li>
              <li>
                In the event of any third-party claim that the app or your
                possession and use of it infringes a third party&apos;s
                intellectual property rights, Faroway (not Apple or Google)
                shall be solely responsible for the investigation, defense,
                settlement, and discharge of such claim.
              </li>
              <li>
                You represent and warrant that (i) you are not located in a
                country that is subject to a U.S. Government embargo or
                designated by the U.S. Government as a &ldquo;terrorist
                supporting&rdquo; country, and (ii) you are not listed on any
                U.S. Government list of prohibited or restricted parties.
              </li>
              <li>
                You acknowledge and agree that Apple Inc. and its subsidiaries
                are third-party beneficiaries of these Terms, and upon your
                acceptance of these Terms, Apple will have the right (and will
                be deemed to have accepted the right) to enforce these Terms
                against you as a third-party beneficiary.
              </li>
            </ul>

            <h2>10. Privacy</h2>
            <p>
              Your use of the Service is also governed by our{" "}
              <Link href="/privacy">Privacy Policy</Link>, which is incorporated
              into these Terms by reference. Please review it carefully to
              understand how we collect, use, and protect your information,
              including how affiliate tracking works.
            </p>

            <h2>11. Disclaimers</h2>
            <p>
              <strong>
                THE SERVICE IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS
                AVAILABLE&rdquo; WITHOUT WARRANTIES OF ANY KIND, WHETHER
                EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE, INCLUDING BUT NOT
                LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
                PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT.
              </strong>
            </p>
            <p>Without limiting the foregoing, we make no warranty that:</p>
            <ul>
              <li>
                The Service will be uninterrupted, timely, secure, or
                error-free.
              </li>
              <li>
                Calculator outputs, point valuations, editorial estimates, or
                AI-generated results will be accurate, reliable, or complete.
              </li>
              <li>
                The Service will meet your specific requirements or
                expectations.
              </li>
              <li>Any errors in the Service will be corrected.</li>
            </ul>
            <p>
              Travel involves inherent risks including but not limited to
              illness, injury, natural disasters, political instability, and
              transportation failures. You acknowledge these risks and accept
              sole responsibility for your travel decisions. Faroway is not
              liable for any travel-related incidents, injuries, losses, delays,
              or damages of any kind.
            </p>

            <h2>12. Limitation of Liability</h2>
            <p>
              <strong>
                TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, FAROWAY AND
                ITS OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, AFFILIATES,
                SUCCESSORS, AND ASSIGNS SHALL NOT BE LIABLE FOR ANY INDIRECT,
                INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE
                DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA,
                GOODWILL, USE, OR OTHER INTANGIBLE LOSSES, ARISING OUT OF OR IN
                CONNECTION WITH:
              </strong>
            </p>
            <ul>
              <li>Your use of or inability to use the Service.</li>
              <li>
                Any calculator outputs, point valuations, editorial estimates,
                or AI-generated content or recommendations.
              </li>
              <li>
                Any credit card or financial product applications, bookings,
                purchases, or transactions made through third-party providers
                linked from the Service.
              </li>
              <li>Any unauthorized access to or alteration of your data.</li>
              <li>Any third-party conduct or content on the Service.</li>
            </ul>
            <p>
              Our total aggregate liability for all claims arising from or
              relating to these Terms or the Service shall not exceed the
              greater of (a) the amount you have paid to Faroway in the twelve
              (12) months preceding the event giving rise to the claim, or (b)
              one hundred U.S. dollars (US $100.00).
            </p>
            <p>
              Some jurisdictions do not allow the exclusion or limitation of
              certain damages. In such jurisdictions, our liability is limited
              to the maximum extent permitted by law.
            </p>

            <h2>13. Indemnification</h2>
            <p>
              You agree to indemnify, defend, and hold harmless Faroway and its
              officers, directors, employees, agents, and affiliates from and
              against any and all claims, liabilities, damages, losses, costs,
              and expenses (including reasonable attorneys&apos; fees) arising
              out of or related to:
            </p>
            <ul>
              <li>Your use of the Service.</li>
              <li>Your violation of these Terms.</li>
              <li>Your violation of any applicable law or regulation.</li>
              <li>Your violation of any third-party rights.</li>
              <li>
                Any User Content you submit or make available through the
                Service.
              </li>
            </ul>

            <h2>14. Dispute Resolution &amp; Arbitration</h2>
            <p>
              <strong>
                PLEASE READ THIS SECTION CAREFULLY. IT AFFECTS YOUR LEGAL
                RIGHTS, INCLUDING YOUR RIGHT TO FILE A LAWSUIT IN COURT.
              </strong>
            </p>
            <p>
              You and Faroway agree to resolve any disputes arising from or
              relating to these Terms or the Service through binding individual
              arbitration, except as described below. Arbitration shall be
              conducted by the American Arbitration Association (AAA) under its
              Consumer Arbitration Rules.
            </p>
            <p>
              <strong>Class Action Waiver:</strong> You and Faroway agree that
              any dispute resolution proceedings will be conducted only on an
              individual basis and not in a class, consolidated, or
              representative action. If for any reason a claim proceeds in court
              rather than arbitration, you and Faroway each waive any right to a
              jury trial.
            </p>
            <p>
              <strong>Exceptions:</strong> Either party may bring an individual
              action in small claims court for disputes within the court&apos;s
              jurisdiction. Either party may seek injunctive or equitable relief
              in any court of competent jurisdiction to prevent the actual or
              threatened infringement of intellectual property rights.
            </p>
            <p>
              <strong>Opt-Out:</strong> You may opt out of this arbitration
              agreement by sending written notice to{" "}
              <a href="mailto:legal@faroway.ai">legal@faroway.ai</a> within 30
              days of first accepting these Terms. The notice must include your
              name, address, and a clear statement that you wish to opt out of
              the arbitration clause.
            </p>

            <h2>15. Termination</h2>
            <p>
              Either party may terminate this agreement at any time. You may
              delete your account in the mobile app from the Profile tab (tap
              Delete Account), or request account deletion by contacting us at{" "}
              <a href="mailto:support@faroway.ai">support@faroway.ai</a> from
              the email address on your account.
            </p>
            <p>
              We may suspend or terminate your access immediately, without prior
              notice, if you violate these Terms, engage in fraudulent activity,
              or for any other reason at our sole discretion. Upon termination:
            </p>
            <ul>
              <li>Your right to use the Service ceases immediately.</li>
              <li>
                We may delete your account data in accordance with our{" "}
                <Link href="/privacy">Privacy Policy</Link>.
              </li>
              <li>
                Sections 5, 6, 7, 11, 12, 13, 14, and 17 shall survive
                termination.
              </li>
            </ul>

            <h2>16. Force Majeure</h2>
            <p>
              Faroway shall not be liable for any failure or delay in
              performance resulting from causes beyond our reasonable control,
              including but not limited to: natural disasters, pandemics,
              epidemics, government actions, war, terrorism, labor disputes,
              power failures, internet or telecommunications failures,
              cyberattacks, or any other event beyond our reasonable control.
            </p>

            <h2>17. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with
              the laws of the State of Delaware, United States, without regard
              to its conflict of law provisions. Subject to the arbitration
              clause above, any legal action not subject to arbitration shall be
              brought in the state or federal courts located in Delaware, and
              you consent to the personal jurisdiction of such courts.
            </p>

            <h2>18. General Provisions</h2>
            <p>
              <strong>Entire Agreement.</strong> These Terms, together with the{" "}
              <Link href="/privacy">Privacy Policy</Link>, constitute the entire
              agreement between you and Faroway regarding the Service and
              supersede all prior agreements.
            </p>
            <p>
              <strong>Severability.</strong> If any provision of these Terms is
              found to be unenforceable or invalid, that provision will be
              limited or eliminated to the minimum extent necessary, and the
              remaining provisions will remain in full force and effect.
            </p>
            <p>
              <strong>Waiver.</strong> Our failure to enforce any right or
              provision of these Terms shall not constitute a waiver of that
              right or provision.
            </p>
            <p>
              <strong>Assignment.</strong> You may not assign or transfer your
              rights under these Terms without our prior written consent. We may
              assign our rights without restriction.
            </p>
            <p>
              <strong>Headings.</strong> Section headings are for convenience
              only and do not affect the interpretation of these Terms.
            </p>

            <h2>19. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will
              notify you of material changes via the app, email, or a prominent
              notice on our website at least 30 days before they take effect.
              The &ldquo;Effective&rdquo; date at the top of this page will be
              updated. Your continued use of the Service after the effective
              date of revised Terms constitutes acceptance. If you do not agree
              to the revised Terms, you must stop using the Service.
            </p>

            <h2>20. Contact Us</h2>
            <p>If you have questions about these Terms, contact us:</p>
            <ul>
              <li>
                General support:{" "}
                <a href="mailto:support@faroway.ai">support@faroway.ai</a>
              </li>
              <li>
                Legal inquiries:{" "}
                <a href="mailto:legal@faroway.ai">legal@faroway.ai</a>
              </li>
              <li>
                Visit our <Link href="/support">Support page</Link>
              </li>
            </ul>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
