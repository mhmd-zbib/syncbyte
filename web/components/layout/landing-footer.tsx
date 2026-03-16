import Image from "next/image";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const footerLinks = [
	{ label: "Courses", href: "/courses" },
	{ label: "About", href: "/about" },
];

export function LandingFooter() {
	return (
		<footer className="relative bg-background">
			<Separator />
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
						className="rounded-xs opacity-60 group-hover:opacity-100 transition-opacity"
					/>
					<span className="font-semibold tracking-tight text-muted-foreground group-hover:text-foreground transition-colors text-sm">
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
										className="h-3 mx-1"
									/>
								)}
								<Link
									href={href}
									className="text-sm text-muted-foreground hover:text-foreground transition-colors px-1"
								>
									{label}
								</Link>
							</li>
						))}
					</ul>
				</nav>

				<span className="text-xs text-muted-foreground">
					© {new Date().getFullYear()} SyncByte
				</span>
			</div>
		</footer>
	);
}
