"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

const TOKEN_KEY = "shorturl_token";
const listeners = new Set<() => void>();

function notifyListeners() {
	listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
	listeners.add(callback);
	const handleStorage = (event: StorageEvent) => {
		if (event.key === TOKEN_KEY || event.key === null) {
			callback();
		}
	};
	window.addEventListener("storage", handleStorage);
	return () => {
		listeners.delete(callback);
		window.removeEventListener("storage", handleStorage);
	};
}

function getTokenSnapshot(): string | null {
	try {
		return window.localStorage.getItem(TOKEN_KEY);
	} catch {
		return null;
	}
}

function getServerSnapshot(): string | null {
	return null;
}

interface JwtPayload {
	sub?: string;
	exp?: number;
}

function parseJwtPayload(token: string): JwtPayload | null {
	try {
		const parts = token.split(".");
		if (parts.length !== 3) return null;
		const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
		const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
		return JSON.parse(atob(padded)) as JwtPayload;
	} catch {
		return null;
	}
}

function isTokenExpired(payload: JwtPayload | null): boolean {
	if (!payload?.exp) return false;
	return payload.exp * 1000 <= Date.now();
}

interface AuthContextValue {
	token: string | null;
	username: string | null;
	isAuthenticated: boolean;
	login: (token: string) => void;
	logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const rawToken = useSyncExternalStore(subscribe, getTokenSnapshot, getServerSnapshot);

	const { token, username } = useMemo(() => {
		if (!rawToken) {
			return { token: null, username: null };
		}
		const payload = parseJwtPayload(rawToken);
		if (!payload || isTokenExpired(payload)) {
			return { token: null, username: null };
		}
		return { token: rawToken, username: payload.sub ?? null };
	}, [rawToken]);

	const login = useCallback((newToken: string) => {
		window.localStorage.setItem(TOKEN_KEY, newToken);
		notifyListeners();
	}, []);

	const logout = useCallback(() => {
		window.localStorage.removeItem(TOKEN_KEY);
		notifyListeners();
	}, []);

	const value = useMemo<AuthContextValue>(
		() => ({
			token,
			username,
			isAuthenticated: token !== null,
			login,
			logout,
		}),
		[token, username, login, logout],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
	const ctx = useContext(AuthContext);
	if (!ctx) {
		throw new Error("useAuth must be used inside an AuthProvider");
	}
	return ctx;
}
