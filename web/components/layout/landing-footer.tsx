import Image from "next/image";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const footerLinks = [
	{ label: "Courses", href: "/courses" },
	{ label: "About", href: "/about" },
];

export function LandingFooter() {
	return (
		<footer className="relative bg-zinc-950">
			<Separator className="bg-zinc-800" />
			<div className="mx-auto max-w-5xl px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
				<Link
					href="/"
					className="flex items-center gap-2 group"
					aria-label="SyncByte home"
				>
					<Image
						src="/logo.png"
						alt="SyncByte"
						width={20}
						height={20}
						className="rounded-xs opacity-70 group-hover:opacity-100 transition-opacity"
					/>
					<span className="font-semibold tracking-tight text-zinc-500 group-hover:text-zinc-300 transition-colors text-sm">
						SyncByte
					</span>
				</Link>

				<nav aria-label="Footer navigation">
					<ul className="flex items-center gap-1" role="list">
						{footerLinks.map(({ label, href }, i) => (
							<li key={href} className="flex items-center gap-1">
								{i > 0 && (
									<Separator
										orientation="vertical"
										className="h-3 bg-zinc-800 mx-1"
									/>
								)}
								<Link
									href={href}
									className="text-sm text-zinc-600 hover:text-zinc-300 transition-colors px-1"
								>
									{label}
								</Link>
							</li>
						))}
					</ul>
				</nav>

				<span className="text-xs text-zinc-600">
					© {new Date().getFullYear()} SyncByte
				</span>
			</div>
		</footer>
	);
}
