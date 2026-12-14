import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sending policy",
  description: `The sending rules ${site.productName} enforces on every workspace: your choice of approval, published contacts only, ramped caps, opt-outs and automatic pauses.`,
  alternates: { canonical: "/sending-policy/" },
  openGraph: { url: "/sending-policy/" },
};

// Every rule on this page is enforced in the app's code (redfox-app: lib/outbound.ts, lib/inboxes.ts,
// lib/inbound.ts, lib/contacts.ts, lib/replies.ts, and lib/demo.ts for Sam, the live demo, whose caps are
// the DEMO_PER_ADDRESS_DAY and DEMO_DAILY_EMAILS defaults). Change the page when the code changes, never before.
//
// A first email can also leave an inbox outside the queue: one an agent writes itself, or one the
// boss approved by email. Since redfox-app 24f1b4b (15 Dec 2026) those follow the same rules
// (lib/agents/mail-note.ts, lib/agents/cold-rules.ts), which is what lets this page say "whoever sent it".
// The one difference is stated in the pacing rule: an email a person approved goes when they chose.
const enforced = [
  {
    title: "You choose who sends.",
    body: "By default, nothing is queued until someone in the workspace approves it. A workspace can instead let its agents send first emails and answers on their own; every rule on this page still applies to what they send. If the draft or the address changes before sending, what goes out is the latest version at send time.",
  },
  {
    title: "Only addresses the company publishes.",
    body: `Contact addresses come from the company's own website. None are guessed, constructed or bought. Addresses meant for something else, such as privacy@, legal@, careers@ or noreply@, are skipped. Before each send, ${site.productName} checks that the address's domain has a mail server; if it has none, nothing is sent. An agent that writes to someone new from its own inbox has to name the page where the address is published.`,
  },
  {
    title: "One first email per company.",
    body: "The database allows one live first email per account. A send is recorded before the mail server is contacted, and a send interrupted midway is closed, not retried, in case it went out. An agent can't write a first email to a second person at a company that has already been emailed (companies are told apart by their email domain).",
  },
  {
    title: "Daily limits the software sets.",
    body: "Nobody types a number: each inbox's limit comes from its age and health. A new inbox sends at most 8 first emails a day in its first week, then about 30% more each week, up to 20 a day, and never more than 30. An inbox that shows a warning sign sends half as many for a few days. The limit counts every first email from the inbox, whoever sent it and by whichever route.",
  },
  {
    title: "Slow, uneven pacing.",
    body: "What the queue and the agents send on their own goes out only inside the workspace's send window, at least five minutes apart, with random gaps in between. An email a person sends by hand, or approves for a set time, goes when they chose; every other rule on this page still applies to it.",
  },
  {
    title: "A way out in every email.",
    body: "Every first email tells the reader how to stop further email, in a line asking them to reply “stop” or in words of its own to the same effect, and carries a List-Unsubscribe header.",
  },
  {
    title: "Opt-outs and bounces are final.",
    body: "A stop reply or a bounce adds the address to the workspace's suppression list at once. Suppressed addresses are never emailed again from that workspace.",
  },
  {
    title: "Inboxes pause themselves.",
    body: "If 3 or more of an inbox's last 100 first emails bounce (over 3%), or the mail provider rejects its login, the inbox stops sending until a person checks it.",
  },
  {
    title: "Setup problems stop the domain.",
    body: "If a receiving server says the sending domain's SPF, DKIM or DMARC records failed its checks, every inbox on that domain stops sending until the records are fixed.",
  },
  {
    title: "No warm-up tricks.",
    body: `${site.productName} never uses warm-up services or automated engagement between inboxes. New inboxes start small and earn their volume with real email.`,
  },
  {
    title: "Replies wait for a person, unless you say otherwise.",
    body: "Redfox labels replies and drafts answers. By default nothing is sent until a person presses Send; a workspace can switch on automatic answers, or let its agents answer. Unsubscribes and out-of-office messages never get an answer.",
  },
  {
    title: "Sam, the live demo, only answers.",
    // What Sam says about herself matches redfox-app lib/demo.ts (SAM_SYSTEM) and lib/demo-text.ts
    // (introduced): her first email opens "Sam here, from Redfox"; she is told never to claim a human
    // life and to answer honestly when asked if she is a bot. She does not announce it unasked, so
    // this page must not say that she does. It says what she is, so the reader knows either way.
    body: `Sam, the agent at sam@redfoxdynamics.tech, is an AI. She writes only to people who emailed her first, and only to that address; mail whose sender fails SPF, DKIM or DMARC checks is skipped. She introduces herself as Sam from Redfox, and is instructed never to claim to be a person and to say that she is an AI when asked. She never contacts the companies she finds for you, ends every email with a stop line, sends at most 12 emails a day to one person and 80 in total, and stops for good when you reply “stop”.${site.demoLive ? "" : " The demo is paused during the private alpha."}`,
  },
  ...(site.managedSending.live ? [{
    title: "New domains settle first.",
    body: "Inboxes from a managed sending pack send no cold email for their first 21 days, then follow the same ramp and limits as every other inbox. Packs use only trusted domain endings (.com today), and each domain's SPF, DKIM and DMARC records are set up before its inboxes are created.",
  }] : []),
  {
    title: "Domain checks before sending.",
    body: "Each connected inbox shows whether its domain publishes SPF and DMARC records and, for Google Workspace, a DKIM key, so problems are visible before the first send.",
  },
];

export default function SendingPolicyPage() {
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <LegalPage eyebrow="Trust" title="Sending policy" updated="15 December 2026">
      <p>
        {site.productName} sends business email for its customers, from inboxes that belong to each customer alone:
        ones they connect, or ones {site.productName} sets up for them. This page lists the rules
        the software enforces on every workspace, what customers agree to, and how to report an email you did not
        want.
      </p>

      <h2>1. What the software enforces</h2>
      <ul>
        {enforced.map((r) => (
          <li key={r.title}>
            <strong>{r.title}</strong> {r.body}
          </li>
        ))}
      </ul>

      <h2>2. Where the mail comes from</h2>
      <p>
        Customers send from mailboxes they connect on their own domains
        {site.managedSending.live ? (
          <>
            , or from a managed sending pack: a separate domain with Google Workspace inboxes that {site.productName} buys and sets up for that one
            customer
          </>
        ) : null}
        .{" "}
        {site.productName} does not send customer outreach from {site.domain} and does not run shared sending servers.
        No inbox or sending domain is shared between customers, so one customer&apos;s mistakes never land on another
        customer&apos;s reputation. The one address that sends from {site.domain} is Sam, the live demo, and
        it only answers people who wrote to it.
      </p>

      <h2>3. What customers agree to</h2>
      <p>
        The <Link href="/terms/">Terms of Service</Link> require every customer to follow the anti-spam, privacy and
        marketing laws that apply to their outreach, to identify themselves and offer a working opt-out, to honour every
        opt-out, and to contact businesses and people only in their professional capacity. Getting around sending
        limits, suppression lists or other safety controls is not allowed, and we can pause sending for any workspace
        that puts recipients or deliverability at risk.
      </p>

      <h2>4. AI research and drafts</h2>
      <p>
        Research reads only the company&apos;s own website, and every account stores the pages it was researched from.
        AI drafts can be wrong; that is why, by default, a person reviews each first email before it is queued, and why agents that send on their own stay inside every limit on this page. Email read from a
        connected Gmail inbox is never sent to OpenAI. Details are in the <Link href="/privacy/">Privacy Policy</Link>.
      </p>

      <h2>5. Report unwanted email</h2>
      <p>
        If you received an email sent through {site.productName} that you did not want, reply &ldquo;stop&rdquo; to it
        and that workspace will not email you again. To report the sender, forward the email with its headers to {mail}.
        We read every report and can pause or suspend the sending workspace.
      </p>
    </LegalPage>
  );
}
