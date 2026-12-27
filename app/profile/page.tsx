"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Button from "../component/button/button";
import { useAuth } from "../context/auth-context";
import {
	ApiError,
	createUserProfile,
	deleteUserProfile,
	getUserProfile,
	updateUserProfile,
	UserProfile,
} from "../lib/api";

export default function ProfilePage() {
	const router = useRouter();
	const { token, username, isAuthenticated, logout } = useAuth();
	const [profile, setProfile] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [message, setMessage] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	useEffect(() => {
		if (!token) {
			return;
		}
		let active = true;
		getUserProfile(token)
			.then((data) => {
				if (!active) return;
				setProfile(data);
				setFirstName(data.firstName);
				setLastName(data.lastName);
				setError(null);
			})
			.catch((err) => {
				if (!active) return;
				if (err instanceof ApiError && err.status === 404) {
					setProfile(null);
					setError(null);
				} else if (err instanceof ApiError && err.status === 401) {
					logout();
				} else {
					setError(err instanceof ApiError ? err.message : "Failed to load profile.");
				}
			})
			.finally(() => {
				if (active) setLoading(false);
			});

		return () => {
			active = false;
		};
	}, [token, logout]);

	if (!isAuthenticated || !token) {
		return (
			<main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
				<h1 className="text-3xl font-bold">Profile</h1>
				<p className="text-green-800">
					Please{" "}
					<Link href="/login" className="font-medium underline">
						log in
					</Link>{" "}
					to manage your profile.
				</p>
			</main>
		);
	}

	const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setError(null);
		setMessage(null);

		if (!firstName.trim() || !lastName.trim() || !password) {
			setError("First name, last name, and password confirmation are required.");
			return;
		}

		setSubmitting(true);
		try {
			const payload = {
				first_name: firstName.trim(),
				last_name: lastName.trim(),
				password,
			};
			const saved = profile
				? await updateUserProfile(payload, token)
				: await createUserProfile(payload, token);
			setProfile(saved);
			setFirstName(saved.firstName);
			setLastName(saved.lastName);
			setPassword("");
			setMessage(profile ? "Profile updated." : "Profile created.");
		} catch (err) {
			if (err instanceof ApiError && err.status === 401) {
				setError("Incorrect password or expired session.");
			} else {
				setError(err instanceof ApiError ? err.message : "Failed to save profile.");
			}
		} finally {
			setSubmitting(false);
		}
	};

	const handleDelete = async () => {
		setError(null);
		setMessage(null);

		if (!password) {
			setError("Enter your password above to delete your profile.");
			return;
		}

		setSubmitting(true);
		try {
			await deleteUserProfile(password, token);
			setProfile(null);
			setFirstName("");
			setLastName("");
			setPassword("");
			setMessage("Profile deleted.");
			router.refresh();
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Failed to delete profile.");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<main className="flex flex-1 items-center justify-center px-6 py-12">
			<div className="w-full max-w-sm rounded-2xl bg-green-50 p-6 shadow-sm">
				<h1 className="text-center text-3xl font-bold text-green-900">Profile</h1>
				<p className="mt-1 text-center text-sm text-green-800">Signed in as {username}</p>

				{loading ? (
					<p className="mt-6 text-center text-sm text-green-800">Loading profile...</p>
				) : (
					<form onSubmit={handleSave} className="mt-6 flex flex-col gap-4">
						<input
							name="firstName"
							type="text"
							placeholder="First Name"
							value={firstName}
							onChange={(e) => setFirstName(e.target.value)}
							className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
						/>
						<input
							name="lastName"
							type="text"
							placeholder="Last Name"
							value={lastName}
							onChange={(e) => setLastName(e.target.value)}
							className="rounded-xl border border-green-300 bg-white px-4 py-2.5 text-green-900 outline-none focus:border-green-600"
						/>
						<input
							name="password"
							type="password"
							placeholder="Confirm Password"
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
						{message && <p className="text-sm text-green-700">{message}</p>}
						<Button
							type="submit"
							title={submitting ? "Saving..." : profile ? "Save Changes" : "Create Profile"}
							disabled={submitting}
							className="bg-green-600 py-2.5 text-white hover:bg-green-700"
						/>
						{profile && (
							<Button
								title="Delete Profile"
								onClick={handleDelete}
								disabled={submitting}
								className="border border-red-400 bg-white py-2 text-red-700 hover:bg-red-50"
							/>
						)}
					</form>
				)}
			</div>
		</main>
	);
}
