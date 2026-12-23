import Link from "next/link";

const GITHUB_PROFILE_URL = "https://github.com/prabhakarshukla";
const GITHUB_REPO_URL = "https://github.com/prabhakarshukla/DSA_Visualizer";

export function Footer() {
  return (
    <footer className="border-t border-border px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-border pb-8">
          {/* Left: Brand */}
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            <span className="font-heading text-[15px] font-extrabold tracking-tight text-foreground">
              DSA Visualizer
            </span>
          </div>

          {/* Right: Contact + Contribute */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-end gap-4">
            <div className="flex flex-col gap-2">
              <a
                href="mailto:prabhakarshukla669@gmail.com"
                className="flex items-center gap-1.5 text-sm text-[#556B2F] hover:text-[#4B5320] transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                prabhakarshukla669@gmail.com
              </a>
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-[#556B2F] hover:text-[#4B5320] transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-4.77 0-0.84-.43-1.54-1.06-2.07l1.19-.71a2.29 2.29 0 0 0 0-2.86l-1.19-.71c-.63-.53-1.06-1.23-1.06-2.07C18.37 4.85 16.16 2 13.54 2C9.21 2 5.38 4.38 2 7.87c0 2.05 1.29 3.82 3 4.99a3 3 0 0 0-1.37 2c0 2.05 1.29 3.82 3 4.99a3 3 0 0 0-1.37 2c0 2.05 1.29 3.82 3 4.99 6.44 0 10.18-3.96 11.56-7.77" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                github.com/prabhakarshukla
              </a>
            </div>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] px-4 py-2 text-sm font-semibold text-[#4B5320] hover:bg-[#F1E8C7] transition-colors"
            >
              Contribute in Project
            </a>
          </div>
        </div>

        {/* Bottom: Copyright */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © 2026 DSA Visualizer
          </p>
        </div>
      </div>
    </footer>
  );
}
