"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "../component/button/button";
import { useAuth } from "../context/auth-context";
import { ApiError, loginAccount } from "../lib/api";

export default function LoginPage() {
	const router = useRouter();
	const { login } = useAuth();
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setError(null);

		if (!username.trim() || !password) {
			setError("Please enter both your username and password.");
			return;
		}

		setSubmitting(true);
		try {
			const token = await loginAccount(username.trim(), password);
			login(token);
			router.push("/");
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Unable to log in. Please try again.");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<main className="flex flex-1 items-center justify-center px-6 py-12">
			<div className="w-full max-w-sm rounded-2xl bg-green-50 p-6 shadow-sm">
				<h1 className="text-center text-3xl font-bold text-green-900">Log In</h1>
				<form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
					<input
						id="username"
						type="text"
						placeholder="Username"
						autoComplete="username"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
					/>
					<input
						id="password"
						type="password"
						placeholder="Password"
						autoComplete="current-password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
					/>
					{error && (
						<p role="alert" className="text-sm text-red-700">
							{error}
						</p>
					)}
					<Button
						type="submit"
						title={submitting ? "Logging in..." : "Log In"}
						disabled={submitting}
						className="bg-green-600 py-2.5 text-white hover:bg-green-700"
					/>
				</form>
				<p className="mt-4 text-center text-sm text-green-800">
					Don&apos;t have an account?{" "}
					<Link href="/signup" className="font-medium underline">
						Sign Up
					</Link>
				</p>
			</div>
		</main>
	);
}
