
import React from "react";
import { Link } from "react-router-dom";

function TermsConditions() {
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
          Terms & Conditions
        </h1>

        <p className="text-slate-400 text-sm mb-8">
          Terms of Use – NutriAI
        </p>

        <div className="space-y-6 text-slate-300 leading-7">

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using NutriAI, you agree to these
              Terms & Conditions. If you do not agree, please
              discontinue using the application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              2. About NutriAI
            </h2>
            <p>
              NutriAI is a health and fitness application that
              provides food analysis, nutrition tracking,
              personalized goals and exercise recommendations.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              3. Health Disclaimer
            </h2>
            <p>
              NutriAI is intended for general informational and
              wellness purposes only. It is not a substitute for
              professional medical advice, diagnosis or treatment.
              Always consult a qualified healthcare professional
              before making important health or dietary decisions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              4. AI-Generated Results
            </h2>
            <p>
              Food analysis and exercise recommendations may be
              generated using AI. Results can contain errors or
              inaccuracies. Always verify important information
              before relying on it.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              5. User Responsibilities
            </h2>
            <p>
              You are responsible for providing accurate information,
              maintaining the security of your account and using
              the application responsibly.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              6. Account Termination
            </h2>
            <p>
              You may delete your account through the Delete Account
              option in Settings. Account deletion is intended to
              permanently remove your account and associated
              personal records covered by the deletion process.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              7. Service Availability
            </h2>
            <p>
              We may update, modify, suspend or discontinue
              application features when necessary.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              8. Changes to Terms
            </h2>
            <p>
              These Terms & Conditions may be updated from time
              to time. Continued use of NutriAI after updates
              means you accept the revised terms.
            </p>
          </section>

          <p className="text-xs text-slate-500 pt-4 border-t border-slate-800">
            Thank you for using NutriAI.
          </p>

        </div>
      </div>
    </div>
  );
}

export default TermsConditions;
