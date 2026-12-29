import { ExternalLink, Zap } from "lucide-react";
import { IpadPoePlanner } from "./components/IpadPoePlanner";

const POE_STANDARD_ROWS = [
  {
    standard: "IEEE 802.3af (PoE Type 1)",
    switchPort: "15.4W",
    delivered100m: "12.95W",
    afterSplitter: "~11.4W USB-C",
    verdict:
      'Risky — can trigger "Not Charging" or slow drain under 24/7 bright display',
  },
  {
    standard: "IEEE 802.3at (PoE+ Type 2)",
    switchPort: "30.0W",
    delivered100m: "25.5W",
    afterSplitter: "~22.4W USB-C",
    verdict:
      'Recommended — sustains 100% battery on 11" & 13" USB-C iPads 24/7',
  },
  {
    standard: "802.3at Midspan Injector",
    switchPort: "30.0W",
    delivered100m: "25.5W",
    afterSplitter: "~22.4W USB-C",
    verdict:
      "Drop-in upgrade when an existing IDF switch only supports 802.3af",
  },
] as const;

const IPAD_POE_FAQS = [
  {
    question:
      "Why does my PoE-powered iPad say 'Not Charging' on an 802.3af switch?",
    answer:
      "IEEE 802.3af delivers at most 12.95W at the end of a 100 m Cat6 run—and after PoE-to-USB-C splitter conversion losses (~88% efficiency), only ~11.4W reaches the iPad. Modern USB-C iPads running 24/7 room scheduling apps peak at 18W–30W, causing battery drain or 'Not Charging' alerts. Upgrading to 802.3at PoE+ (25.5W delivered) resolves this.",
  },
  {
    question:
      "How much PoE switch wattage headroom should I budget per conference room?",
    answer:
      "Reserve 30.0W per 802.3at PoE+ port plus 20% switch PSU headroom (36W total switch budget per room) so multiple iPads charging simultaneously after a power outage never brown out a switch bank.",
  },
  {
    question:
      "How does a 24 mm glass-mullion enclosure hide the PoE USB-C cable?",
    answer:
      "A 24 mm slim bezel includes an internal recessed perimeter channel sized for a compact 90° right-angle USB-C plug. The PoE-to-USB-C splitter sits inside the drywall 1-gang box or behind the aluminum mullion wire raceway, leaving zero exposed cords.",
  },
  {
    question: "When should I specify UV-stable ASA instead of PETG-CF?",
    answer:
      "PETG-CF matte black (~80°C HDT) works cleanly for interior conference rooms and hallways. For tablets mounted directly behind sun-exposed storefront or atrium glass, specify UV-stable ASA (~95°C HDT) to prevent solar heat creep and UV fading.",
  },
] as const;

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Blueprint Header */}
      <header className="bg-blueprint border-b border-slate-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-cyan-300">
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span>802.3af vs 802.3at PoE+ · Drywall &amp; Glass Mullion</span>
            </div>
            <a
              href="https://bayproto.com/tools/ipad-poe-planner"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400 transition hover:text-cyan-300"
            >
              <span>Hosted live at bayproto.com/tools/ipad-poe-planner · Apache-2.0</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>

          <div className="mt-4 max-w-3xl">
            <h1 className="text-2xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl">
              iPad PoE Power Budget &amp;{" "}
              <span className="text-amber-400">Glass-Mullion Planner</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Open-source IEEE 802.3af vs. 802.3at PoE+ switch budget calculator,
              USB-C splitter conversion loss estimator, and thermal polymer guide
              for 1–50 commercial iPad kiosks and conference room schedulers.
            </p>
          </div>
        </div>
      </header>

      {/* Main Interactive Tool */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <IpadPoePlanner />

        {/* Quick Reference PoE Table */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            PoE Standards Quick Reference (802.3af vs. 802.3at PoE+)
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Delivered PD wattage accounts for worst-case 100 m Cat6 DC loop
            resistance, plus ~88% typical PoE-to-USB-C PD splitter efficiency.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-4">PoE Standard</th>
                  <th className="py-2.5 pr-4">Switch Source (PSE)</th>
                  <th className="py-2.5 pr-4">Delivered @ 100 m</th>
                  <th className="py-2.5 pr-4">Usable USB-C PD</th>
                  <th className="py-2.5">24/7 iPad Scheduler Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {POE_STANDARD_ROWS.map((row) => (
                  <tr key={row.standard}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {row.standard}
                    </td>
                    <td className="py-3 pr-4 font-mono">{row.switchPort}</td>
                    <td className="py-3 pr-4 font-mono">{row.delivered100m}</td>
                    <td className="py-3 pr-4 font-mono text-cyan-800">
                      {row.afterSplitter}
                    </td>
                    <td className="py-3 text-xs text-slate-600">
                      {row.verdict}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Engineering FAQs */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Frequently Asked iPad PoE &amp; Mullion Questions
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {IPAD_POE_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <h3 className="text-sm font-bold text-slate-900">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 font-mono text-xs text-slate-500 sm:px-6 lg:px-8">
          <a
            href="https://bayproto.com/tools/ipad-poe-planner"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-cyan-700"
          >
            Hosted live at bayproto.com/tools/ipad-poe-planner · Apache-2.0
          </a>
          <a
            href="https://github.com/BayProto/ipad-poe-planner"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-cyan-700"
          >
            GitHub Source (BayProto/ipad-poe-planner)
          </a>
        </div>
      </footer>
    </div>
  );
}
