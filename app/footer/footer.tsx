import Link from "next/link";

export default function Footer() {
	return (
		<footer className="w-full bg-green-100 px-6 py-4 text-green-900">
			<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-col gap-0.5 text-left">
					<span className="text-base font-medium">Shrink URL</span>
					<span className="text-sm text-green-800">
						© {new Date().getFullYear()} Shrink Link. Built by davinash97.
					</span>
				</div>
				<nav className="flex items-center gap-4 text-sm">
					<Link href="/about" className="hover:underline">
						About
					</Link>
					<Link href="/contact" className="hover:underline">
						Contact
					</Link>
				</nav>
			</div>
		</footer>
	);
}
