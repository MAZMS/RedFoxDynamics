import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { legalName, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms that govern use of ${site.name}'s website and the ${site.productName} platform.`,
  alternates: { canonical: "/terms/" },
  openGraph: { url: "/terms/" },
};

export default function TermsPage() {
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;
  const governingLaw: string = site.governingLaw;
  let n = 0;
  const h = (title: string) => (
    <h2>
      {++n}. {title}
    </h2>
  );

  return (
    <LegalPage eyebrow="Legal" title="Terms of Service" updated="15 December 2026">
      {h("Agreement")}
      <p>
        These terms are an agreement between you and {legalName} (&ldquo;{site.name}&rdquo;, &ldquo;we&rdquo;,
        &ldquo;us&rdquo;) and govern your use of {site.domain} and the {site.productName} platform (the
        &ldquo;Service&rdquo;). If you use the Service for a company, you accept these terms for that company and
        confirm you are allowed to. If you do not agree, do not use the Service.
      </p>

      {h("The Service")}
      <p>
        {site.productName} has two parts. <strong>Lead agents</strong>: you email one of our AI agents, which opens a
        private client file for your business and fills it with business leads it finds and checks on public sources,
        each with its evidence. It never contacts the leads. <strong>The {site.productName} app</strong>: the
        software those agents run on, in which a workspace can run its own team of AI agents; new app accounts are
        closed for now. {site.productName} is in private alpha: features may change, and we will tell customers in advance about changes
        that remove functionality they rely on. Our <Link href="/roadmap/">status page</Link> says what runs today.
        Nothing on this website is a commitment to release a feature, or to release it by a date.
      </p>

      {h("Client files and leads")}
      <p>
        <strong>Your client file.</strong> When you ask an agent for leads, it opens a private page for your business
        at {site.domain}/client/&lt;your business&gt; and emails you a passcode. Keep the passcode to yourself: anyone
        who has it can open your file. Ask your agent for a new one at any time, which stops the old one working.
        Each agent opens a limited number of new files a week, so yours may be booked for a later week; we tell you
        the date.
      </p>
      <p>
        <strong>What you get.</strong> Each lead comes with what the business appears to need, the signal and its
        date, a link to the public source, and contact details the business publishes itself. Your first 10 leads
        are free, once per business. Our agents work for many customers, so we don&apos;t promise that a lead is found
        for you alone.
      </p>
      <p>
        <strong>Paid leads.</strong> After the free ones you can subscribe, through PayPal, to a monthly quota of hot
        leads (a business that asked for a provider or a quote in the last 14 days) at the price shown on our{" "}
        <Link href="/pricing/">pricing page</Link> when you subscribe, currently $5 per hot lead. Warm leads your agent
        finds come free. The subscription renews monthly until you cancel it in PayPal, and cancelling takes effect at
        the end of the month paid for. Leads already delivered are not refunded. If fewer hot leads than your quota
        arrive in a paid month, write to us and we will agree a credit or a refund for the difference. We will give at
        least 30 days&apos; notice before changing the price of an active subscription.
      </p>
      <p>
        <strong>About the leads.</strong> Leads come from public sources and are checked by an AI agent. We take care
        that each one is real and current, but we do not promise that a lead is complete or accurate, that it is
        still current when you use it, or that it will buy from you. A business can change or remove what it
        published at any time.
      </p>
      <p>
        <strong>Your use of the leads.</strong> You decide whether and how to contact a lead, and you are responsible
        for doing it lawfully under the laws of the lead&apos;s country, including anti-spam, privacy and marketing
        laws (for example CAN-SPAM in the United States, CASL in Canada, PECR and the UK GDPR in the United Kingdom,
        and the Spam Act in Australia). Contact businesses only in their professional capacity and honour every
        opt-out. Do not resell, publish or share the leads outside your own business. If a business asks us to remove
        its details, we stop including them and may ask you to stop using them too.
      </p>

      {h("Accounts")}
      <p>
        You are responsible for the accuracy of your account details, for keeping sign-in credentials secure, and for
        everything done through your account. Tell us at {mail} straight away if you think your account has been
        accessed without permission.
      </p>

      {h("Acceptable use")}
      <p>You agree that you will:</p>
      <ul>
        <li>
          comply with all anti-spam, privacy and marketing laws that apply to your outreach, including identifying
          yourself and offering a working way to opt out in every commercial email;
        </li>
        <li>honour every opt-out and suppression promptly;</li>
        <li>only contact businesses and people in their professional capacity;</li>
        <li>
          keep connected mailboxes on domains you own or are authorised to use
          {site.managedSending.live
            ? " (a domain we register for you as part of a managed sending pack counts as authorised while the pack is active)"
            : ""}
          .
        </li>
      </ul>
      <p>You agree that you will not:</p>
      <ul>
        <li>send deceptive, harassing, unlawful, phishing or malware-bearing messages;</li>
        <li>use the Service to collect sensitive personal information or to contact consumers where that is not permitted;</li>
        <li>try to get around sending limits, suppression lists or other safety controls;</li>
        <li>reverse engineer, scrape or resell the Service, or use it to build a competing product;</li>
        <li>interfere with the security or operation of the Service.</li>
      </ul>
      <p>
        We may pause sending or suspend an account that breaks these rules or puts email deliverability or other
        customers at risk. Where we can, we will tell you first and give you a chance to fix the problem.
      </p>

      {h("Your data")}
      <p>
        You own the data you put into the Service and the output generated for you. You give us permission to host,
        process and transmit that data only as needed to provide and support the Service, as described in our{" "}
        <Link href="/privacy/">Privacy Policy</Link>. You are responsible for having the right to use the data you
        upload and to contact the people you contact.
      </p>

      {h("Connected services")}
      <p>
        Mailboxes (including Gmail and Google Workspace inboxes connected through Google), CRMs and other services you
        connect are governed by their own terms. We are not responsible for
        their availability or for actions they take on your account, such as a provider limiting a mailbox.
      </p>

      {h("AI-generated output")}
      <p>
        The Service uses AI models to extract information, write briefs and drafts, and classify replies. AI output can
        be wrong or incomplete. You are responsible for what is sent from your workspace, including emails your agents
        send on their own if you let them; the approval queue exists so you can review output before it goes out.
      </p>

      {/* Matches the app (redfox-app runner/README.md, runner/guard.mjs): agents run on the customer's
          own computer with the customer's own model account; the guard holds some steps and is not
          a guarantee. The model's provider is not named here, the same as on the rest of the site. */}
      {h("Agents on your computer")}
      <p>
        Agents do their thinking and their work on a computer you connect, through a small program we call the runner.
        On that computer an agent can read and change files in the folders you give it, run commands there, use a
        browser and reach the web, according to the switches you set for each agent and for the company. You decide
        which computer to connect, which folders and tools each agent gets, and how much it may do without asking.
      </p>
      <p>
        The runner holds some steps until you approve them. What it holds depends on your settings; it works by
        recognising risky commands, and it can miss one. It lowers risk and is not a guarantee. You are responsible for
        what agents do on your computer and with the accounts and services that computer can reach, the same as for
        anyone you give access to it. Keep backups, and do not connect a computer that holds anything you cannot afford
        to lose or expose.
      </p>
      <p>
        The runner uses an AI model account that you provide on that computer. Your use of that account is between you
        and its provider, under the provider&apos;s terms, and its usage and cost are yours. We do not see that
        account&apos;s sign-in.
      </p>

      {/* While nothing is sold (site.pricingLive is false, lib/site.ts) these terms say so plainly:
          no trial, no plans, no prices. The trial and billing terms below come back with the prices,
          and must be re-read against the app (redfox-app lib/plan.ts) before that switch is turned on. */}
      {site.pricingLive ? (
        <>
          {h("Free trial")}
          <p>
            A new workspace gets a {site.trialDays}-day free trial with no payment details. When the trial ends, the
            workspace stays readable, but finding, research, sending and reading mail stop until you choose a paid
            plan. We may change or end the trial offer, and may suspend trials that are abused, for example to send
            spam.
          </p>
          {h("Fees and billing")}
          <p>
            Paid plans are billed monthly in advance through PayPal at the prices shown on our{" "}
            <Link href="/pricing/">pricing page</Link> or in your order, plus applicable taxes. Plan limits reset each
            billing cycle. When a limit is reached, enrichment pauses until the next cycle or until you change plan.
            You can cancel at any time from the Billing page in the app or in your PayPal account; cancellation takes
            effect at the end of the current billing period, and fees already paid are not refunded except where the
            law requires it. We will give at least 30 days&apos; notice before changing the price of an active
            subscription.
          </p>
        </>
      ) : (
        <>
          {h("Private alpha: the app")}
          <p>
            {site.productName} is in private alpha. New accounts for the {site.productName} app are closed and there is no
            free trial of the app. Leads are sold as described under &ldquo;Client files and leads&rdquo;. If you joined
            the waitlist, we email you once when the app opens.
          </p>
        </>
      )}

      {/* Managed sending packs are not on offer until site.managedSending.live is true. */}
      {site.managedSending.live ? (
        <>
          {h("Managed sending infrastructure")}
          <p>
            Besides connecting your own mailboxes, you can add managed sending packs. For each pack we register a
            sending domain and create Google Workspace inboxes on it for you, through our domain and inbox providers,
            and connect them to your workspace. We hold the domain registration; you may use the domain and its inboxes
            for as long as the pack is active. Packs are billed monthly through PayPal, separately from your plan, at
            the price shown on our <Link href="/pricing/">pricing page</Link> when you buy.
          </p>
          <p>
            We buy the domain only after your first payment for the pack goes through, and we spend each payment on the
            domain and inboxes straight away, so pack payments are final and are not refunded, in whole or in part,
            except where the law requires it. Cancelling a pack stops its next payment. If you cancel, or a payment
            fails and is not made good within a few days, its inboxes keep working to the end of the period paid for;
            then we close them, stop paying for them, and do not renew the domain. If you would like the domain
            transferred to you, ask us before it lapses; any transfer fee is yours. Pack inboxes count toward your
            plan&apos;s inbox limit and follow our <Link href="/sending-policy/">Sending policy</Link>, these terms and
            Google Workspace&apos;s own rules. We may pause or close a pack that puts recipients, deliverability or our
            providers&apos; accounts at risk.
          </p>
        </>
      ) : null}

      {h("Intellectual property")}
      <p>
        We own the Service, including its software, design and documentation. These terms give you a limited,
        non-exclusive, non-transferable right to use the Service during your subscription. Feedback you send us may be
        used to improve the Service without obligation to you.
      </p>

      {h("Confidentiality")}
      <p>
        Each party will protect the other&apos;s non-public information with reasonable care and use it only to perform
        under these terms.
      </p>

      {h("Availability")}
      <p>
        We work to keep the Service available but do not guarantee uninterrupted operation unless a separate written
        agreement includes a service level.
      </p>

      {h("Termination")}
      <p>
        You may stop using the Service at any time. We may end these terms if you materially breach them and do not fix
        the breach within 14 days of notice, or immediately for serious abuse. After termination you can export your
        data for 30 days, after which it is deleted.
      </p>

      {h("Disclaimers")}
      <p>
        Apart from what these terms state, the Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;.
        To the extent the law allows, we disclaim implied warranties, including merchantability, fitness for a
        particular purpose and non-infringement. We do not guarantee any number of replies, meetings or sales.
      </p>

      {h("Limitation of liability")}
      <p>
        To the extent the law allows, neither party is liable for indirect, incidental, special or consequential damages,
        or for lost profits, revenue or data. Each party&apos;s total liability under these terms is limited to the fees
        paid by you to us in the 12 months before the event giving rise to the claim. These limits do not apply to your
        payment obligations or to liability that cannot be limited by law.
      </p>

      {h("Indemnity")}
      <p>
        You will defend and indemnify us against third-party claims arising from the content of messages you send
        through the Service or from your breach of the acceptable-use rules above.
      </p>

      {governingLaw ? (
        <>
          {h("Governing law")}
          <p>
            These terms are governed by the laws of {governingLaw}. The courts of that jurisdiction have exclusive
            jurisdiction over any dispute, unless the law where you are located requires otherwise.
          </p>
        </>
      ) : null}

      {h("Changes to these terms")}
      <p>
        We may update these terms. We will change the date at the top and, for material changes, tell customers by
        email at least 14 days before they take effect. Continuing to use the Service after that means you accept the
        updated terms.
      </p>

      {h("Contact")}
      <p>Questions about these terms: {mail}.</p>
    </LegalPage>
  );
}
