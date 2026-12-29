import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, Link2, Mail, Share2 } from "lucide-react";

export interface ToolShareBarProps {
  shareUrl: string;
  shareTitle: string;
  shareSummary: string;
  markdownSnippet: string;
  emailSubject: string;
  emailBody: string;
}

const subscribeNoop = () => () => {};
const getNativeShareSupport = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";
const getServerShareSupport = () => false;

/**
 * Copies text using the async Clipboard API with an offscreen textarea fallback
 * for browsers or contexts where navigator.clipboard.writeText is unavailable.
 */
export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to hidden-textarea execCommand fallback
    }
  }

  if (typeof document === "undefined") {
    return false;
  }

  let textarea: HTMLTextAreaElement | null = null;
  try {
    textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    if (textarea && textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}

export function ToolShareBar({
  shareUrl,
  shareTitle,
  shareSummary,
  markdownSnippet,
  emailSubject,
  emailBody,
}: ToolShareBarProps) {
  const [copiedMode, setCopiedMode] = useState<"link" | "markdown" | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const canNativeShare = useSyncExternalStore(
    subscribeNoop,
    getNativeShareSupport,
    getServerShareSupport,
  );

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const scheduleReset = (mode: "link" | "markdown") => {
    setCopiedMode(mode);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopiedMode(null);
      resetTimerRef.current = null;
    }, 2000);
  };

  const handleCopyLink = async () => {
    const ok = await copyTextWithFallback(shareUrl);
    if (ok) {
      scheduleReset("link");
    }
  };

  const handleCopyMarkdown = async () => {
    const ok = await copyTextWithFallback(markdownSnippet);
    if (ok) {
      scheduleReset("markdown");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      return;
    }
    try {
      await navigator.share({
        title: shareTitle,
        text: shareSummary,
        url: shareUrl,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
    }
  };

  const redditHref = `https://www.reddit.com/submit?url=${encodeURIComponent(
    shareUrl,
  )}&title=${encodeURIComponent(shareTitle)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl,
  )}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareTitle,
  )}&url=${encodeURIComponent(shareUrl)}`;
  const emailHref = `mailto:?subject=${encodeURIComponent(
    emailSubject,
  )}&body=${encodeURIComponent(emailBody)}`;

  return (
    <div
      data-testid="tool-share-bar"
      className="mt-4 min-w-0 rounded-xl border border-slate-900/10 bg-white/95 p-3.5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
          Share This Exact Spec
        </p>
        <span className="font-mono text-[10px] text-slate-500">
          Shareable Link + Reddit / Slack / Jira Markdown
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Copy Link"
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
            copiedMode === "link"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-slate-300 bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {copiedMode === "link" ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleCopyMarkdown}
          aria-label="Copy Markdown"
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
            copiedMode === "markdown"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-cyan-600/30 bg-cyan-50 text-cyan-950 hover:border-cyan-600 hover:bg-cyan-100"
          }`}
        >
          {copiedMode === "markdown" ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>Copied MD!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" />
              <span>Copy Markdown</span>
            </>
          )}
        </button>

        <a
          href={redditHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Reddit"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-900"
        >
          <span>Reddit</span>
        </a>

        <a
          href={linkedInHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-500 hover:bg-sky-50 hover:text-sky-900"
        >
          <span>LinkedIn</span>
        </a>

        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-500 hover:bg-slate-100 hover:text-slate-950"
        >
          <span>X</span>
        </a>

        <a
          href={emailHref}
          aria-label="Share via Email"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-950"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span>Email</span>
        </a>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            aria-label="Share…"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-cyan-500 hover:bg-slate-50 hover:text-slate-950"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" />
            <span>Share…</span>
          </button>
        )}
      </div>
    </div>
  );
}
