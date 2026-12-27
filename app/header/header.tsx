"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "../context/auth-context";

export default function Header() {
	const { isAuthenticated, username, logout } = useAuth();
	const router = useRouter();

	const handleLogout = () => {
		logout();
		router.push("/");
	};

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
			<div className="flex items-center gap-3 text-sm">
				{isAuthenticated ? (
					<>
						<Link href="/profile" className="font-medium text-green-900 hover:underline">
							{username ?? "Profile"}
						</Link>
						<button
							type="button"
							onClick={handleLogout}
							className="cursor-pointer rounded-lg border border-green-600 px-3 py-1.5 font-medium text-green-800 hover:bg-green-200 transition-colors"
						>
							Log Out
						</button>
					</>
				) : (
					<>
						<Link href="/login" className="font-medium text-green-900 hover:underline">
							Log In
						</Link>
						<Link
							href="/signup"
							className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 transition-colors"
						>
							Get Started
						</Link>
					</>
				)}
			</div>
		</header>
	);
}
