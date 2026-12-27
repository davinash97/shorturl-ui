"use client";

import Link from "next/link";

export default function Header() {
	return (
		<header className="w-full flex items-center justify-between bg-green-100 px-6 py-3">
			<div className="flex items-center gap-6">
				<Link href="/" className="text-lg font-semibold text-green-900">
					Shrink URL
				</Link>
				<nav className="flex items-center gap-4 text-sm text-green-900">
					<Link href="/about" className="hover:underline">
						About
					</Link>
					<Link href="/contact" className="hover:underline">
						Contact
					</Link>
				</nav>
			</div>
			<div className="flex items-center gap-3">
				<Link
					href="/signup"
					className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors"
				>
					Get Started
				</Link>
			</div>
		</header>
	);
}
