"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "../component/button/button";
import { useAuth } from "../context/auth-context";
import { ApiError, createUserProfile, loginAccount, registerAccount } from "../lib/api";

export default function SignupPage() {
	const router = useRouter();
	const { login } = useAuth();
	const [formData, setFormData] = useState({
		firstName: "",
		lastName: "",
		username: "",
		password: "",
		confirmPassword: "",
	});
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setError(null);

		const firstName = formData.firstName.trim();
		const lastName = formData.lastName.trim();
		const username = formData.username.trim();
		const { password, confirmPassword } = formData;

		if (!firstName || !lastName || !username || !password) {
			setError("Please fill in all fields.");
			return;
		}
		if (password !== confirmPassword) {
			setError("Passwords do not match.");
			return;
		}

		setSubmitting(true);
		let loggedIn = false;
		try {
			await registerAccount(username, password);
			const token = await loginAccount(username, password);
			login(token);
			loggedIn = true;
			await createUserProfile({ first_name: firstName, last_name: lastName, password }, token);
			router.push("/");
		} catch (err) {
			const message = err instanceof ApiError ? err.message : "Unable to complete sign up.";
			if (loggedIn) {
				setError(`Account created, but profile setup failed: ${message}. Finish it on the Profile page.`);
			} else {
				setError(message);
			}
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<main className="flex flex-1 items-center justify-center px-6 py-12">
			<div className="w-full max-w-sm rounded-2xl bg-green-50 p-6 shadow-sm">
				<h1 className="text-center text-3xl font-bold text-green-900">Sign Up</h1>
				<form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
					<input
						name="firstName"
						type="text"
						placeholder="First Name"
						autoComplete="given-name"
						value={formData.firstName}
						onChange={handleChange}
						className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
					/>
					<input
						name="lastName"
						type="text"
						placeholder="Last Name"
						autoComplete="family-name"
						value={formData.lastName}
						onChange={handleChange}
						className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
					/>
					<input
						name="username"
						type="text"
						placeholder="Username"
						autoComplete="username"
						value={formData.username}
						onChange={handleChange}
						className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
					/>
					<input
						name="password"
						type="password"
						placeholder="Password"
						autoComplete="new-password"
						value={formData.password}
						onChange={handleChange}
						className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
					/>
					<input
						name="confirmPassword"
						type="password"
						placeholder="Confirm Password"
						autoComplete="new-password"
						value={formData.confirmPassword}
						onChange={handleChange}
						className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
					/>
					{error && (
						<p role="alert" className="text-sm text-red-700">
							{error}
						</p>
					)}
					<Button
						type="submit"
						title={submitting ? "Creating account..." : "Create Account"}
						disabled={submitting}
						className="bg-green-600 py-2.5 text-white hover:bg-green-700"
					/>
				</form>
				<p className="mt-4 text-center text-sm text-green-800">
					Already have an account?{" "}
					<Link href="/login" className="font-medium underline">
						Log In
					</Link>
				</p>
			</div>
		</main>
	);
}
