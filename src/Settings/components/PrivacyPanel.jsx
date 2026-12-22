import { Link } from 'react-router-dom';

export default function PrivacyPanel() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4 sm:px-6 transition-colors">
      <div className="max-w-4xl mx-auto rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-sm">
        <div className="mb-6 border-b border-gray-200 dark:border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
              Privacy Policy
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Last Updated: December 22, 2026
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors self-start sm:self-auto"
          >
            Back to Home
          </Link>
        </div>

        <div className="max-w-none space-y-6 text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              1. Introduction
            </h2>
            <p className="mt-2">
              Welcome to SIB - Sengunthar In Business (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;). We are committed to protecting your privacy and safeguarding your personal information. This Privacy Policy explains how we collect, use, disclose, and protect your information when you use our web platform and mobile applications (collectively, the &ldquo;Platform&rdquo;).
            </p>
            <p className="mt-2">
              By using the SIB Platform, you agree to the practices described in this Privacy Policy. If you do not agree with these policies, please do not use the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              2. Information We Collect
            </h2>

            <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
              2.1 Personal Information
            </h3>
            <p className="mt-2">
              We collect information you provide directly when you:
            </p>
            <ul className="mt-2 ml-6 list-disc space-y-1">
              <li>Register or maintain an account (name, email address, phone number)</li>
              <li>Complete your member profile (company name, business category, industry details, and optional bio or profile details)</li>
              <li>Submit referrals, TYFTB (Thank You for the Business), or one-to-one meeting records</li>
              <li>Upload profile photos or meeting images using your camera or photo gallery (optional, user-initiated)</li>
              <li>Participate in chapter meetings, events, and announcements</li>
              <li>Contact support or submit an inquiry form</li>
            </ul>

            <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
              2.2 Business Information
            </h3>
            <ul className="mt-2 ml-6 list-disc space-y-1">
              <li>Company name, business vertical, and contact details shared in the member directory</li>
              <li>Referral exchanges and business transaction totals</li>
              <li>Meeting attendance and chapter leadership records</li>
              <li>Visitor invitations and member-to-member meeting logs</li>
            </ul>

            <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
              2.3 Technical and Automatically Collected Information
            </h3>
            <ul className="mt-2 ml-6 list-disc space-y-1">
              <li>Device type, operating system, and browser information</li>
              <li>IP address and sign-in timestamps for account security review</li>
              <li>Push notification device tokens (Firebase Cloud Messaging) on mobile apps when notifications are enabled</li>
              <li>Aggregated page-view analytics on the web platform (Vercel Analytics)</li>
              <li>Essential session cookies and local caching used strictly to keep you signed in and display profile data faster</li>
            </ul>
            <p className="mt-2">
              We do not track your device GPS location in the background.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              3. How We Use Your Information
            </h2>
            <ul className="mt-2 ml-6 list-disc space-y-1">
              <li>Provide, maintain, and secure your SIB account and chapter services</li>
              <li>Facilitate business networking, referrals, and member-to-member connections</li>
              <li>Manage chapter memberships, renewals, meetings, events, and attendance</li>
              <li>Generate chapter and member performance analytics and leaderboards</li>
              <li>Deliver important meeting alerts, announcements, and renewal reminders (in-app, email, or optional push notifications)</li>
              <li>Respond to support requests and contact inquiries</li>
              <li>Prevent fraud, abuse, and unauthorized access</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              4. Information Sharing and Disclosure
            </h2>
            <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
              4.1 Within the SIB Network
            </h3>
            <p className="mt-2">
              Your business profile and chapter networking activity may be visible to fellow members, chapter coordinators, chapter presidents, and regional administrators as part of the SIB directory and cross-chapter networking.
            </p>

            <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
              4.2 Third-Party Service Providers
            </h3>
            <p className="mt-2">
              We rely on trusted infrastructure providers to operate the Platform, including:
            </p>
            <ul className="mt-2 ml-6 list-disc space-y-1">
              <li>Google Firebase (authentication, cloud file storage, and mobile push notifications)</li>
              <li>Vercel (web hosting and privacy-friendly web analytics)</li>
              <li>Cloud database and email delivery providers for storing chapter records and sending account emails</li>
            </ul>

            <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
              4.3 Legal Requirements
            </h3>
            <p className="mt-2">
              We may disclose information if required by applicable law, court order, or valid governmental request.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              5. Data Security
            </h2>
            <p className="mt-2">
              We use HTTPS/TLS encryption for data in transit, signed session cookies, role-based access controls, and Firebase Authentication to protect accounts. No internet transmission or electronic storage method is completely immune to risk, and we encourage members to use strong, unique passwords and sign out on shared devices.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              6. Data Retention
            </h2>
            <p className="mt-2">
              We retain member and chapter records for as long as your membership remains active and as reasonably required for historical chapter reporting, dispute resolution, and legal compliance.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              7. Your Privacy Rights
            </h2>
            <p className="mt-2">
              Depending on your jurisdiction, you may request access to, correction of, export of, or deletion of your personal information (subject to legal and chapter record-keeping requirements). To exercise these rights, please email us at{' '}
              <a
                href="mailto:senguntharinbusinesserode@gmail.com"
                className="text-amber-700 dark:text-amber-400 underline font-medium"
              >
                senguntharinbusinesserode@gmail.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              8. Children&rsquo;s Privacy
            </h2>
            <p className="mt-2">
              The Platform is a business networking service intended for adults (18 years and older). We do not knowingly collect personal information from children. If you believe a child has submitted personal data, please contact us immediately so we can remove it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              9. Cookies and Local Storage
            </h2>
            <p className="mt-2">
              We use essential session cookies for authentication and local browser storage to cache non-sensitive UI preferences (such as theme) and temporary session profile display data, which is cleared on sign-out.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              10. Third-Party Links
            </h2>
            <p className="mt-2">
              The Platform may link to external websites or messaging services (such as WhatsApp or social media profiles). We are not responsible for the privacy practices of third-party services.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              11. Changes to This Privacy Policy
            </h2>
            <p className="mt-2">
              We may update this Privacy Policy periodically. Changes will be posted on this page with an updated &ldquo;Last Updated&rdquo; date. Continued use of the Platform after updates constitutes acceptance of the revised policy.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              12. Contact Us
            </h2>
            <p className="mt-2">
              For privacy questions, data requests, or complaints, please contact:
            </p>
            <div className="mt-4 rounded-xl bg-gray-50 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 p-4 space-y-1">
              <p className="font-semibold text-gray-900 dark:text-gray-100">
                SIB - Sengunthar In Business
              </p>
              <p>
                Email:{' '}
                <a
                  href="mailto:senguntharinbusinesserode@gmail.com"
                  className="text-amber-700 dark:text-amber-400 underline font-medium"
                >
                  senguntharinbusinesserode@gmail.com
                </a>
              </p>
              <p>
                Phone:{' '}
                <a
                  href="tel:+919842761144"
                  className="text-amber-700 dark:text-amber-400 underline font-medium"
                >
                  +91 9842761144
                </a>
              </p>
              <p className="pt-1">Erode, Tamil Nadu 638009, India</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
