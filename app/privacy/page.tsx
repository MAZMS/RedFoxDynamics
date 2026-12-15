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
    <LegalPage eyebrow="Legal" title="Privacy Policy" updated="16 December 2026">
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
        <li>
          <strong>People at businesses we contact</strong>: owners and managers of Australian businesses our agents
          contact on behalf of a solar installer, and people whose business contact details we found for that.
        </li>
      </ul>

      <h2>3. Information we collect</h2>
      <p>
        <strong>Website.</strong> This website sets no cookies and runs no analytics or advertising trackers. Fonts are
        served from our own domain. Our hosting provider keeps standard request logs (IP address, browser user agent,
        requested URL and time) for security and operations. The live demo section asks app.redfoxdynamics.tech for
        Sam&apos;s status, and pressing a button there tells it someone is about to write; neither request carries
        personal information. The film on the home page is hosted by YouTube. Nothing is requested from YouTube until
        you press play; from then on the player loads from youtube-nocookie.com, and Google receives your IP address
        and what you play, under Google&apos;s privacy policy.
      </p>
      <p>
        <strong>Requests and email.</strong> When you email one of our agents, request access or write to us, we
        receive the details you include, such as your name, work email, company, city, system sizes and the postcodes
        you serve. We use them to reply and to set up your city.
      </p>
      <p>
        <strong>Waitlist.</strong> If you join the waitlist, we keep your email address only to tell you when {site.productName}{" "}
        opens, and send nothing else. To stop abuse we also keep a one-way hash of your network address for an hour&apos;s
        rate limit; the address itself is not stored. Ask us at any time and we delete your email from the list.
      </p>
      <p>
        <strong>Live demo (Sam).</strong> When you email sam@redfoxdynamics.tech, we receive your message, your email
        address and the name your mail program sends, and anything else you write in the thread. Sam, an AI agent
        running on {site.productName}, reads your company&apos;s public website (from your email&apos;s domain, or a site
        you name), works out who might buy from you, finds companies that fit and emails you a write-up. Sam writes only
        to the address that wrote to it, introduces itself as Sam from {site.productName}, never contacts the companies
        it lists, and stops for good if you reply &ldquo;stop&rdquo;.
      </p>
      <p>
        <strong>Customer accounts.</strong> Name, work email, company and workspace settings. If you sign in with
        Google, we receive your Google account&apos;s name, email address, profile picture and account ID; we never see
        your Google password. Payments are handled by PayPal: we receive the subscription&apos;s plan, status and
        billing dates, never your card or bank details.
      </p>
      <p>
        <strong>Workspace data.</strong> Data a customer collects or creates in the Service: company names, websites
        and other public business information; names, job titles and business email addresses of contacts; scoring
        rubrics; and email messages sent and received through mailboxes the customer connects.
      </p>
      <p>
        <strong>Businesses we contact for installers.</strong> For an Australian solar installer, our agents look
        for businesses in the postcodes that installer serves, only in public sources such as a company&apos;s own
        website and public business listings, never from logins, paywalls or harvested address lists. We keep the
        business&apos;s name, address, website and business phone, and the name, role, work email or phone of the
        person we speak to. When we book a meeting we also keep what they tell us and send us to qualify it: their
        role, whether they own or lease the building, and the electricity bill they choose to share; and the record of
        the call (we say at the start of the call when it is recorded). We share the appointment and its proof with the
        installer it was booked for, and with no one else. Every email has a free way to opt out, and we stop for anyone
        who asks, by email or on the phone. To have your details removed, email {site.email}.
      </p>
      <p>
        <strong>Client files.</strong> If you are an installer working with us, we keep your name, email address,
        business name, ABN and website, your city and postcodes, the appointments in your file with their proof, your
        status and notes on them, your feedback, a scrypt hash of your passcode (never the passcode itself), and when you
        opened the file, with a one-way hash of your network address to stop passcode guessing. If you subscribe,
        PayPal handles the payment: we receive the subscription&apos;s id, status, quota and billing dates, never your
        card or bank details.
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
        <li>To find and contact businesses for an installer, book their meetings and keep the proof in that installer&apos;s file.</li>
        <li>To reply to messages, rental requests and access requests.</li>
        <li>To meet legal obligations.</li>
      </ul>
      <p>
        Apart from appointments and their proof, which go to the installer they were booked for, we do not
        sell or share personal information. We do not use one customer&apos;s workspace data to serve
        another customer.
      </p>

      <h2>5. AI processing</h2>
      <p>
        The Service uses Google&apos;s Gemini models through Google Cloud Vertex AI to extract information from public web
        pages, write account briefs and draft text, and classify and answer email replies. These requests are processed
        under Google Cloud&apos;s data processing terms. Generated output is stored in the customer&apos;s workspace.
      </p>
      <p>
        If Gemini is unavailable, the same requests are sent to a backup model so the Service keeps working: Anthropic
        first, then OpenAI. The text sent is the same in each case: public web page text, the workspace&apos;s own
        description of what it sells, and the email conversation being answered. During the beta, requests sent to
        OpenAI may be used by OpenAI to improve its models, so email read through a Gmail connection is never sent to
        OpenAI (see section 6). Every request is logged in the workspace with the model that handled it.
      </p>
      <p>
        Replies can be answered automatically. When a workspace turns this on, simple replies (interest, questions and
        objections) are answered without a person reviewing each one. Requests to stop are honoured without a reply,
        and a message asking whether it is talking to an automated system is held for a person. The live demo is the
        exception: Sam answers automatically, including when asked whether it is automated, and says plainly that it
        is an AI agent.
      </p>

      <h2>6. Google sign-in and Gmail</h2>
      <p>
        <strong>Sign in with Google</strong> asks Google only for your name, email address and profile picture, to
        create and open your account.
      </p>
      <p>
        <strong>Connect Gmail</strong> lets a workspace send from and read a Gmail or Google Workspace inbox. It asks
        for two permissions: to send email (gmail.send) and to read email (gmail.readonly). We use them only to:
      </p>
      <ul>
        <li>send the emails a customer approved or set to go out automatically, and the replies the customer&apos;s settings allow;</li>
        <li>
          check new messages in the inbox for replies from people the workspace emailed (or from test senders, or from
          anyone if the customer turns that on), store those replies in the workspace, and label and draft answers to
          them;
        </li>
        <li>detect bounces and opt-out requests so those addresses are never emailed again.</li>
      </ul>
      <p>
        Other messages are skipped: only their sender and headers are read to decide that, and they are not stored. We
        never change or delete anything in the mailbox. Gmail data is not used for advertising, is not sold, is not
        used to train AI models, and is not read by people at {site.name} except with the customer&apos;s permission, for
        security, or where the law requires it. Reply text from Gmail is sent only to Gemini on Google Cloud Vertex AI
        and, as a backup, to Anthropic, to label and draft answers.
      </p>
      <p>
        {site.name}&apos;s use and transfer of information received from Google APIs to any other app will adhere to the{" "}
        <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>,
        including the Limited Use requirements.
      </p>
      <p>
        You can remove access at any time by disconnecting the inbox in {site.productName} (we delete the stored token
        and revoke it with Google) or at{" "}
        <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.
      </p>

      <h2>7. Customers&apos; role for business-contact data</h2>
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

      <h2>8. Service providers</h2>
      <p>We use the following providers to run the Service:</p>
      <ul>
        <li>
          <strong>Google Cloud Platform</strong>: hosting, the application database (Cloud SQL for PostgreSQL, in the
          United States), storage, logging, search and AI model inference.
        </li>
        <li>
          <strong>Google sign-in and the Gmail API</strong>: signing in, and the inboxes customers connect with Google.
        </li>
        <li>
          <strong>OpenAI and Anthropic</strong>: backup AI model inference when Gemini is unavailable.
        </li>
        <li>
          <strong>Email providers chosen by the customer</strong> (for example Google Workspace or Microsoft 365):
          sending and receiving through connected mailboxes.
        </li>
        <li>
          <strong>PayPal</strong>: subscription billing and payments.
        </li>
        <li>
          <strong>Inbox Supply</strong> (a Google Workspace reseller that also registers domains), for customers who add
          a managed sending pack: the domain name, the inbox addresses and their sender names. The inboxes are Google
          Workspace mailboxes, so Google processes the mail in them.
        </li>
        <li>
          <strong>Titan</strong>: the mailbox the live demo&apos;s agent, Sam, sends from and reads
          (sam@redfoxdynamics.tech).
        </li>
      </ul>

      <h2>9. Retention</h2>
      <ul>
        <li>Account and workspace data: kept while the account is active, and deleted within 30 days after it closes.</li>
        <li>Data export: available for 30 days after cancellation.</li>
        <li>Website request logs: kept for up to 30 days.</li>
        <li>
          Live demo conversations with Sam, and the research for them: deleted from the Service 30 days after the last
          message. Opt-out records are kept so we never write again.
        </li>
        <li>
          Mailbox passwords and Google access tokens: deleted as soon as the inbox is disconnected, its managed sending
          pack ends, or the account closes.
        </li>
        <li>Billing records: kept as long as tax and accounting law requires.</li>
      </ul>

      <h2>10. Security</h2>
      <p>
        Data is encrypted in transit with TLS and at rest by our hosting providers. Mailbox passwords and Google access tokens are
        encrypted before they are stored, with a key kept in a secrets manager. Access to production systems is limited to the people who operate
        the Service.
      </p>

      <h2>11. Your rights</h2>
      <p>
        Depending on where you live, you may have the right to access, correct, delete or export your personal
        information, and to object to or restrict how it is used. To make a request, write to {mail}. We respond within
        30 days. If your data is in a customer&apos;s workspace, we may refer your request to that customer and help them
        answer it.
      </p>

      <h2>12. International transfers</h2>
      <p>
        The Service runs on Google Cloud infrastructure, which may be located in a different country from yours. We
        rely on our providers&apos; contractual safeguards for these transfers.
      </p>

      <h2>13. Children</h2>
      <p>The Service is for businesses and is not directed at anyone under 16.</p>

      <h2>14. Changes</h2>
      <p>
        We will update this page when our practices change and change the date at the top. If a change materially
        affects customers, we will tell them by email before it takes effect.
      </p>

      <h2>15. Contact</h2>
      <p>
        {legalName}
        {site.location ? `, ${site.location}` : ""}. Email: {mail}.
      </p>
    </LegalPage>
  );
}
