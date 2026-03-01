import Link from "next/link";

const footerLinks = [
  { label: "Courses", href: "/courses" },
  { label: "About", href: "/about" },
];

export function LandingFooter() {
  return (
    <footer className="relative border-t border-zinc-800 bg-zinc-950">
      <div className="mx-auto max-w-5xl px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link
          href="/"
          className="font-bold tracking-tight text-zinc-400 hover:text-zinc-50 transition-colors"
        >
          SyncByte
        </Link>

        <nav aria-label="Footer navigation">
          <ul className="flex items-center gap-6" role="list">
            {footerLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <span className="text-sm text-zinc-500">
          © {new Date().getFullYear()} SyncByte. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
