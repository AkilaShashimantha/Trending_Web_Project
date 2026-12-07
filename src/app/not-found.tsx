import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Calculator, DollarSign, Newspaper, TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found (404)",
  description:
    "The requested page could not be found on TaxEstimator Online. Explore our 1099 freelance tax estimator, fee optimizer, HYSA calculator, or News Desk.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 text-slate-800">
      <div className="rounded-3xl border border-[#EAEAE3] bg-white p-8 sm:p-12 shadow-xs text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-spruce-50 text-spruce-800">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div className="mt-4 font-mono text-xs font-bold uppercase tracking-wider text-emeraldTactile-700">
          Error 404 &bull; Page Not Found
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          We couldn&apos;t locate that page
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 leading-relaxed">
          The calculator route or research guide you requested may have been moved or consolidated. Use any of the primary tools or editorial sections below to continue.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
          <Link
            href="/tools/freelance-tax-estimator"
            className="flex items-center justify-between rounded-xl border border-[#EAEAE3] bg-[#FBFBF9] p-4 transition hover:border-emeraldTactile hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-spruce-800 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900">1099 Freelance Tax Estimator</div>
                <div className="text-[11px] text-slate-500">Schedule SE, QBI &amp; 50 states + DC</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-emeraldTactile-700 shrink-0" />
          </Link>

          <Link
            href="/tools/stripe-fee-calculator"
            className="flex items-center justify-between rounded-xl border border-[#EAEAE3] bg-[#FBFBF9] p-4 transition hover:border-emeraldTactile hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-spruce-800 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900">Stripe &amp; PayPal Fee Optimizer</div>
                <div className="text-[11px] text-slate-500">Reverse invoice fee calculator</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-emeraldTactile-700 shrink-0" />
          </Link>

          <Link
            href="/tools/hysa-compound-calculator"
            className="flex items-center justify-between rounded-xl border border-[#EAEAE3] bg-[#FBFBF9] p-4 transition hover:border-emeraldTactile hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-spruce-800 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900">HYSA Wealth vs. Inflation</div>
                <div className="text-[11px] text-slate-500">1099-INT tax drag &amp; real yield</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-emeraldTactile-700 shrink-0" />
          </Link>

          <Link
            href="/news"
            className="flex items-center justify-between rounded-xl border border-[#EAEAE3] bg-[#FBFBF9] p-4 transition hover:border-emeraldTactile hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <Newspaper className="h-5 w-5 text-spruce-800 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900">Tax &amp; Money News Desk</div>
                <div className="text-[11px] text-slate-500">Primary-source IRS &amp; macro guides</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-emeraldTactile-700 shrink-0" />
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 border-t border-[#EAEAE3] pt-6 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-spruce-800 px-5 py-2.5 font-bold text-white transition hover:bg-spruce-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDCD2] bg-white px-5 py-2.5 font-semibold text-slate-700 transition hover:bg-[#F4F4F0]"
          >
            <span>Report a Broken Link</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
