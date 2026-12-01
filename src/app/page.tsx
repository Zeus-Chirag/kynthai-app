import { StructuredData } from '@/components/structured-data';

// Render the landing page with a short ISR TTL (60s) so the CDN serves cached
// HTML instantly (TTFB ~100ms vs ~800ms server render) while staying fresh.
//
// Why not `revalidate = 3600` (the old value)? That left a stale cache entry
// served indefinitely when background regeneration failed — the live site
// served a 2-day-old empty-shell HTML while the deployed JS was current,
// causing React hydration error #418 and "pages missing" symptoms.
//
// Why not `force-dynamic` (the current value)? It renders the static marketing
// HTML on every request (TTFB ~800ms), hurting Core Web Vitals (LCP/FCP).
//
// 60s is short enough that a failed regeneration can never leave content stale
// for long, and long enough to cut TTFB dramatically. `suppressHydrationWarning`
// on <html> handles the theme-class hydration, and the phone mockup is wrapped
// in a hydration-safe skeleton (ssr:false + identical SSR markup), so the
// hydration-error class of bug does not recur.
export const revalidate = 60;

interface RootPageProps {
  children: React.ReactNode;
}

/**
 * Root page (/) — Server Component.
 *
 * Renders:
 *  1. StructuredData (existing JSON-LD from layout.tsx)
 *  2. MedicalOrganization + MedicalWebPage JSON-LD
 *  3. Health Data Protection medical disclaimer above-the-fold (SSR-rendered, SEO-friendly)
 *
 * PortalClient wraps children in an ErrorBoundary for all routes,
 * so these Server Components render in the SSR HTML chunk first.
 */
export default function RootPage({ children }: RootPageProps) {
  const BASE = process.env.NEXT_PUBLIC_APP_URL || 'https://kynthai.app';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalOrganization',
        '@id': BASE + '/#organization',
        name: 'Kynthai',
        url: BASE,
        logo: BASE + '/logo.png',
        description:
          'Kynthai is an AI-powered health companion for families, offering medicine reminders, health tracking, doctor video consultations, lab test bookings, and family health management, Privacy-first.',
        // No street address published yet: the company has not registered a
        // corporate mailing address, and publishing a placeholder or inferred
        // one would be a false claim. Contact is email-only until registration.
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: 'hello@kynthai.app',
            url: BASE,
          },
          {
            '@type': 'ContactPoint',
            contactType: 'privacy',
            email: 'privacy@kynthai.app',
          },
        ],
        sameAs: [
          'https://www.linkedin.com/company/kynthai/',
          'https://www.crunchbase.com/organization/kynthai',
          'https://github.com/Kynthai',
          'https://x.com/kynthai',
        ],

        knowsAbout: [
          'Medication Adherence',
          'Family Health Management',
          'AI Health Assistant',
          'Telemedicine',
          'Lab Test Booking',
          'Privacy-first Healthcare',
        ],
        areaServed: { '@type': 'Country', name: 'United States' },
      },
      {
        '@type': 'MedicalWebPage',
        '@id': BASE + '/#webpage',
        url: BASE,
        name: "Kynthai - America's AI Health Companion for Families",
        description:
          'AI-powered medicine reminders, doctor video consultations, lab tests and family health management for American households. Free to start. Privacy-first. Documents encrypted at rest; all traffic uses TLS.',
        isPartOf: { '@id': BASE + '/#website' },
        about: { '@id': BASE + '/#organization' },
        inLanguage: 'en-US',
        accessMode: ['textual', 'visual'],
        accessibilityControl: ['fullKeyboardControl', 'highContrast'],
        specialty: 'Family Medicine, Preventive Health, Digital Health',
        audience: {
          '@type': 'Audience',
          audienceType: 'Patients, Families, Caretakers, Doctors, Labs',
          geographicArea: { '@type': 'Country', name: 'United States' },
        },
      },
    ],
  };

  return (
    <>
      <StructuredData pathname="/" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* GEO: Server-rendered answer-first content for AI answer engines */}
      <main suppressHydrationWarning>
        <section>
          <h1>Kynthai — America's AI Health Companion for Families</h1>
          <p>
            Kynthai is a family-first AI health app designed for US households managing
            medications for 2–4 family members. It combines medication adherence,
            drug-safety intelligence, doctor consultations, and lab test bookings — all
            in one privacy-first care experience. Kynthai is not a HIPAA-covered entity
            and does not diagnose or treat medical conditions.
          </p>
        </section>

        <section>
          <h2>How do medication reminders improve adherence?</h2>
          <p>
            Kynthai keeps one schedule per medication per family member, with natural-language
            entry, snooze, adherence streaks and caretaker alerts. Missed doses surface to the
            caretaker rather than disappearing. Drug and food interaction checks run before a
            dose is taken. This is informational content about medication adherence. It is not
            medical advice. Always follow your prescriber's instructions and ask a clinician
            before changing a regimen.
          </p>
          <p>
            According to the CDC, medication non-adherence causes approximately 125,000 deaths
            annually in the United States ({'<a'} href="https://www.cdc.gov" target="_blank" rel="noopener noreferrer">CDC</a>).
            Proper medication adherence can reduce hospitalizations and improve health outcomes
            for patients with chronic conditions ({'<a'} href="https://www.who.int" target="_blank" rel="noopener noreferrer">WHO</a>).
          </p>
        </section>

        <section>
          <h2>What drug and food interactions should you check?</h2>
          <p>
            An interaction happens when one substance changes how another medicine works. Kynthai
            runs drug and food interaction checks before a dose is taken and flags potential issues
            for review. It also supports prescription scanning and pill identification from a photo.
            Check common interaction types: drug–drug, drug–food, drug–supplement, and drug–condition.
            Always confirm with a clinician or pharmacist before starting, stopping or combining
            medications.
          </p>
          <p>
            The FDA maintains a drug interaction database for prescription medications
            ({'<a'} href="https://www.fda.gov/drugs" target="_blank" rel="noopener noreferrer">FDA</a>).
            The NIH provides resources on drug interactions and dietary supplements
            ({'<a'} href="https://www.nih.gov" target="_blank" rel="noopener noreferrer">NIH</a>).
          </p>
        </section>

        <section>
          <h2>How does Kynthai support family health management?</h2>
          <p>
            In most households, one person ends up as the informal care coordinator: tracking a
            parent's blood-pressure pills, a child's antibiotics, a spouse's lab results. Kynthai
            puts care coordination in one account with up to four member profiles — so a missed dose
            alerts the caretaker, a new prescription is checked for interactions before it is taken,
            and a lab report sits in the same place as the doctor's note. Role-based access lets the
            caretaker manage without exposing every member's data to everyone.
          </p>
        </section>

        <section>
          <h2>How does Kynthai compare to other medication reminder apps?</h2>
          <p>
            Kynthai suits families managing multi-generational care who need medication adherence,
            drug-interaction checking, doctor consults and lab bookings in one dashboard. Alternatives
            like Medisafe and MyTherapy focus on single-patient reminders without family care coordination.
          </p>
          <table>
            <thead>
              <tr>
                <th>Criterion</th>
                <th>Kynthai</th>
                <th>Medisafe</th>
                <th>MyTherapy</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Family members per account</td>
                <td>Up to 4</td>
                <td>1 (primary user)</td>
                <td>1 (primary user)</td>
              </tr>
              <tr>
                <td>Drug & food interaction checks</td>
                <td>Yes, before each dose</td>
                <td>Limited</td>
                <td>Basic</td>
              </tr>
              <tr>
                <td>Doctor video consultations</td>
                <td>Yes, where available</td>
                <td>No</td>
                <td>No</td>
              </tr>
              <tr>
                <td>Lab test booking</td>
                <td>Yes, where partners exist</td>
                <td>No</td>
                <td>No</td>
              </tr>
              <tr>
                <td>Prescription scanning</td>
                <td>Yes, via camera</td>
                <td>Yes</td>
                <td>Yes</td>
              </tr>
              <tr>
                <td>Caretaker missed-dose alerts</td>
                <td>Yes, real-time</td>
                <td>No</td>
                <td>No</td>
              </tr>
              <tr>
                <td>Free tier</td>
                <td>1 member, 10 medications</td>
                <td>Limited free</td>
                <td>Limited free</td>
              </tr>
              <tr>
                <td>Limitation</td>
                <td>Not HIPAA-covered; informational only</td>
                <td>Single-patient focus</td>
                <td>Single-patient focus</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section>
          <h2>Who is behind Kynthai?</h2>
          <p>
            "I built Kynthai because my mother's medication schedule lived in my phone alarms and
            a group chat. One missed dose alert to me would have saved a trip to the ER." — Chirag
            Koshti, Founder, Kynthai LLC. Kynthai is operated by Kynthai LLC, a Missouri limited
            liability company based in Harrisonville, Missouri. The company was founded in 2025.
          </p>
        </section>

        <section>
          <h2>Sources & References</h2>
          <p>
            Kynthai references the following authoritative sources for health information:
          </p>
          <ul>
            <li>
              <a href="https://www.cdc.gov" target="_blank" rel="noopener noreferrer">CDC — Centers for Disease Control and Prevention</a>
            </li>
            <li>
              <a href="https://www.fda.gov/drugs" target="_blank" rel="noopener noreferrer">FDA — Food and Drug Administration, Drugs</a>
            </li>
            <li>
              <a href="https://www.who.int" target="_blank" rel="noopener noreferrer">WHO — World Health Organization</a>
            </li>
            <li>
              <a href="https://www.nih.gov" target="_blank" rel="noopener noreferrer">NIH — National Institutes of Health</a>
            </li>
            <li>
              <a href="https://www.ahrq.gov" target="_blank" rel="noopener noreferrer">AHRQ — Agency for Healthcare Research and Quality</a>
            </li>
          </ul>
          <p>
            All AI outputs on Kynthai are informational only and not medical advice. Always consult
            a licensed medical professional before making medical decisions.
          </p>
        </section>
      </main>
      {children}
    </>
  );
}
