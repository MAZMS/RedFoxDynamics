import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { legalName, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses and protects personal information.`,
  alternates: { canonical: "/privacy/" },
  openGraph: { url: "/privacy/" },
};

export default function PrivacyPage() {
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <LegalPage eyebrow="Legal" title="Privacy Policy" updated="10 December 2026">
      <h2>1. Who we are</h2>
      <p>
        {legalName} (&ldquo;{site.name}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates the website at{" "}
        {site.domain} and the {site.productName} software platform (the &ldquo;Service&rdquo;). You can reach us about
        anything in this policy at {mail}.
      </p>

      <h2>2. What this policy covers</h2>
      <p>This policy applies to three groups of people:</p>
      <ul>
        <li>
          <strong>Website visitors</strong>: anyone who visits {site.domain}.
        </li>
        <li>
          <strong>Customers</strong>: people who sign up for, administer or use a {site.productName} workspace.
        </li>
        <li>
          <strong>Business contacts</strong>: people whose business contact details are processed in the Service on
          behalf of a customer, for example because a customer is contacting their company.
        </li>
      </ul>

      <h2>3. Information we collect</h2>
      <p>
        <strong>Website.</strong> This website sets no cookies and runs no analytics or advertising trackers. Fonts are
        served from our own domain. Our hosting provider keeps standard request logs (IP address, browser user agent,
        requested URL and time) for security and operations.
      </p>
      <p>
        <strong>Access requests and email.</strong> When you request access or write to us, we receive the details you
        include, such as your name, work email, company and what you sell.
      </p>
      <p>
        <strong>Customer accounts.</strong> Name, work email, company, workspace settings, and billing details. Card
        payments are handled by our payment processor; we do not store full card numbers.
      </p>
      <p>
        <strong>Workspace data.</strong> Data a customer collects or creates in the Service: company names, websites
        and other public business information; names, job titles and business email addresses of contacts; scoring
        rubrics; and email messages sent and received through mailboxes the customer connects.
      </p>
      <p>
        <strong>Usage and security logs.</strong> Sign-in events, actions taken in a workspace, and system logs needed
        to run, debug and secure the Service.
      </p>

      <h2>4. How we use information</h2>
      <ul>
        <li>To provide, maintain and support the Service.</li>
        <li>To process workspace data on a customer&apos;s instructions.</li>
        <li>To bill customers and manage accounts.</li>
        <li>To detect abuse, protect email deliverability, and keep the Service secure.</li>
        <li>To reply to messages and access requests.</li>
        <li>To meet legal obligations.</li>
      </ul>
      <p>
        We do not sell personal information. We do not use one customer&apos;s workspace data to serve another customer.
      </p>

      <h2>5. AI processing</h2>
      <p>
        The Service uses Google&apos;s Gemini models through Google Cloud Vertex AI to extract information from public web
        pages, write account briefs and draft text, and classify and answer email replies. These requests are processed
        under Google Cloud&apos;s data processing terms. Generated output is stored in the customer&apos;s workspace.
      </p>
      <p>
        If Gemini is unavailable, the same requests are sent to a backup model so the Service keeps working: OpenAI
        first, then Anthropic. The text sent is the same in each case: public web page text, the workspace&apos;s own
        description of what it sells, and the email conversation being answered. During the beta, requests sent to
        OpenAI may be used by OpenAI to improve its models. Every request is logged in the workspace with the model
        that handled it.
      </p>
      <p>
        Replies can be answered automatically. When a workspace turns this on, simple replies (interest, questions and
        objections) are answered without a person reviewing each one. Requests to stop are honoured without a reply,
        and a message asking whether it is talking to an automated system is held for a person.
      </p>

      <h2>6. Customers&apos; role for business-contact data</h2>
      <p>
        For workspace data about business contacts, the customer decides who to contact and why, and we process that
        data on the customer&apos;s behalf. Customers are responsible for having a lawful basis to contact people and for
        complying with the anti-spam and privacy laws that apply to their outreach.
      </p>
      <p>
        If you received an email sent through {site.productName} and do not want further contact, reply to that email
        with &ldquo;unsubscribe&rdquo; or write to {mail}. Your address will be suppressed in that customer&apos;s
        workspace, and we will pass your request on to the customer.
      </p>

      <h2>7. Service providers</h2>
      <p>We use the following providers to run the Service:</p>
      <ul>
        <li>
          <strong>Google Cloud Platform</strong>: hosting, storage, logging, search and AI model inference.
        </li>
        <li>
          <strong>Neon</strong>: the application database (PostgreSQL), hosted in the United States.
        </li>
        <li>
          <strong>OpenAI and Anthropic</strong>: backup AI model inference when Gemini is unavailable.
        </li>
        <li>
          <strong>Email providers chosen by the customer</strong> (for example Google Workspace or Microsoft 365):
          sending and receiving through connected mailboxes.
        </li>
        <li>
          <strong>Payment processor</strong>: subscription billing.
        </li>
      </ul>

      <h2>8. Retention</h2>
      <ul>
        <li>Account and workspace data: kept while the account is active, and deleted within 30 days after it closes.</li>
        <li>Data export: available for 30 days after cancellation.</li>
        <li>Website request logs: kept for up to 30 days.</li>
        <li>Billing records: kept as long as tax and accounting law requires.</li>
      </ul>

      <h2>9. Security</h2>
      <p>
        Data is encrypted in transit with TLS and at rest by our hosting providers. Mailbox credentials are encrypted
        before they are stored, with a key kept in a secrets manager. Access to production systems is limited to the people who operate
        the Service.
      </p>

      <h2>10. Your rights</h2>
      <p>
        Depending on where you live, you may have the right to access, correct, delete or export your personal
        information, and to object to or restrict how it is used. To make a request, write to {mail}. We respond within
        30 days. If your data is in a customer&apos;s workspace, we may refer your request to that customer and help them
        answer it.
      </p>

      <h2>11. International transfers</h2>
      <p>
        The Service runs on Google Cloud and Neon infrastructure, which may be located in a different country from yours. We
        rely on our providers&apos; contractual safeguards for these transfers.
      </p>

      <h2>12. Children</h2>
      <p>The Service is for businesses and is not directed at anyone under 16.</p>

      <h2>13. Changes</h2>
      <p>
        We will update this page when our practices change and change the date at the top. If a change materially
        affects customers, we will tell them by email before it takes effect.
      </p>

      <h2>14. Contact</h2>
      <p>
        {legalName}
        {site.location ? `, ${site.location}` : ""}. Email: {mail}.
      </p>
    </LegalPage>
  );
}
