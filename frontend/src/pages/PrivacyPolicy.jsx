
import React from "react";
import { Link } from "react-router-dom";

function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/Settings"
          className="text-blue-400 hover:text-blue-300 text-sm"
        >
          ← Back to Settings
        </Link>

        <h1 className="text-3xl font-bold mt-6 mb-2">
          Privacy Policy
        </h1>

        <p className="text-slate-400 text-sm mb-8">
          NutriAI – Your Health & Fitness Companion
        </p>

        <div className="space-y-6 text-slate-300 leading-7">

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              1. Information We Collect
            </h2>
            <p>
              NutriAI may collect account information, profile details,
              food logs, nutrition information, fitness preferences,
              workout-related information and notification preferences
              that you provide while using the application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              2. How We Use Your Information
            </h2>
            <p>
              Your information is used to manage your account, display
              your nutrition dashboard, calculate nutrition goals,
              provide food analysis and exercise recommendations,
              and manage reminders and notifications.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              3. AI-Based Features
            </h2>
            <p>
              When you use AI-powered features such as food analysis
              or recommendations, relevant information you submit may
              be processed by third-party AI services to generate
              results.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              4. Password and Account Security
            </h2>
            <p>
              Account passwords are stored in hashed form rather than
              as plain text. You should keep your login credentials
              confidential and use a strong password.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              5. Notifications
            </h2>
            <p>
              If you enable browser notifications, NutriAI may store
              your notification subscription and reminder preferences
              to provide the notifications you request. You can
              control notification permissions through your browser.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              6. Data Deletion
            </h2>
            <p>
              You can request deletion of your account using the
              Delete Account option in Settings. This removes your
              account and the associated personal records covered
              by the account deletion process.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              7. Third-Party Services
            </h2>
            <p>
              NutriAI uses third-party services for hosting, database
              storage and AI-powered functionality. Those services
              may process information as needed to provide their
              functionality.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              8. Changes to This Policy
            </h2>
            <p>
              This Privacy Policy may be updated when NutriAI's
              features or data practices change. Please review this
              page periodically.
            </p>
          </section>

          <p className="text-xs text-slate-500 pt-4 border-t border-slate-800">
            By using NutriAI, you acknowledge that you have read
            this Privacy Policy.
          </p>

        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;
