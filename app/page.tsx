"use client";

import Link from "next/link";
import { useState } from "react";

import Button from "./component/button/button";
import { useAuth } from "./context/auth-context";
import { ApiError, buildShortUrl, shortenUrl } from "./lib/api";

export default function Home() {
	const { token, isAuthenticated, logout } = useAuth();
	const [inputUrl, setInputUrl] = useState("");
	const [shortUrl, setShortUrl] = useState<string | null>(null);
	const [copied, setCopied] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setError(null);
		setCopied(false);

		const trimmed = inputUrl.trim();
		if (!trimmed) {
			setError("Please enter a URL to shorten.");
			return;
		}

		if (!isAuthenticated || !token) {
			setError("Please log in to shorten URLs.");
			return;
		}

		setSubmitting(true);
		try {
			const result = await shortenUrl(trimmed, token);
			setShortUrl(buildShortUrl(result.token));
		} catch (err) {
			if (err instanceof ApiError && err.status === 401) {
				logout();
				setError("Your session expired. Please log in again.");
			} else {
				setError(err instanceof ApiError ? err.message : "Failed to shorten URL.");
			}
		} finally {
			setSubmitting(false);
		}
	};

	const handleCopy = async () => {
		if (!shortUrl) return;
		try {
			await navigator.clipboard.writeText(shortUrl);
			setCopied(true);
		} catch {
			setError("Could not copy automatically — please copy the link manually.");
		}
	};

	return (
		<main className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-16 text-center">
			<h1 className="text-5xl font-bold sm:text-7xl">
				Shrink your <span className="text-green-500">Links</span>
			</h1>
			<p className="max-w-2xl text-green-800">
				A fast, straightforward URL shortener for clean, shareable links.
			</p>

			<form
				onSubmit={handleSubmit}
				className="flex w-full max-w-2xl items-center gap-3 rounded-2xl bg-green-50 p-2 text-green-900 shadow-sm focus-within:ring-2 focus-within:ring-green-400"
			>
				<span className="select-none pl-2" aria-hidden="true">
					🔗
				</span>
				<input
					type="url"
					name="inputUrl"
					id="inputUrl"
					value={inputUrl}
					onChange={(e) => setInputUrl(e.target.value)}
					placeholder="https://example.com/very/long/link"
					aria-label="URL to shorten"
					className="flex-1 bg-transparent py-3 text-center outline-none"
				/>
				<Button
					title={submitting ? "..." : "Shrink"}
					type="submit"
					disabled={submitting}
					className="bg-green-600 px-5 py-2.5 text-white hover:bg-green-700"
				/>
			</form>

			{!isAuthenticated && (
				<p className="text-sm text-green-800">
					<Link href="/login" className="font-medium underline">
						Log in
					</Link>{" "}
					or{" "}
					<Link href="/signup" className="font-medium underline">
						create an account
					</Link>{" "}
					to shorten URLs.
				</p>
			)}

			{error && (
				<p role="alert" className="text-sm text-red-700">
					{error}
				</p>
			)}

			{shortUrl && (
				<div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-green-300 bg-green-50 px-5 py-3">
					<a
						href={shortUrl}
						target="_blank"
						rel="noopener noreferrer"
						className="font-medium text-green-700 underline"
					>
						{shortUrl}
					</a>
					<Button
						title={copied ? "Copied!" : "Copy"}
						onClick={handleCopy}
						className="bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
					/>
				</div>
			)}
		</main>
	);
}
