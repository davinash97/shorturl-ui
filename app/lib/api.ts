export interface ApiResponse<T> {
	code: number;
	message: string;
	response: T;
}

export interface ErrorResponse {
	code: number;
	message: string;
}

export interface UrlDto {
	token: string;
	longUrl: string;
}

export interface UserProfile {
	id: string;
	username: string;
	firstName: string;
	lastName: string;
}

export class ApiError extends Error {
	status: number;

	constructor(status: number, message: string) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const SHORT_URL_BASE = (process.env.NEXT_PUBLIC_SHORT_URL_BASE ?? "http://localhost:8080").replace(/\/$/, "");

export function buildShortUrl(token: string): string {
	return `${SHORT_URL_BASE}/${token}`;
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
	const headers = new Headers(init.headers);
	if (token) {
		headers.set("Authorization", `Bearer ${token}`);
	}
	if (init.body && !headers.has("Content-Type")) {
		headers.set("Content-Type", "application/json");
	}

	const res = await fetch(`${API_BASE}${path}`, {
		...init,
		headers,
	});

	if (res.status === 204) {
		return undefined as T;
	}

	const text = await res.text();
	let payload: unknown = null;
	if (text) {
		try {
			payload = JSON.parse(text);
		} catch {
			payload = null;
		}
	}

	if (!res.ok) {
		const errorMessage =
			(payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string"
				? payload.message
				: null) ??
			res.statusText ??
			"Request failed";
		throw new ApiError(res.status, errorMessage);
	}

	if (payload && typeof payload === "object" && "response" in payload) {
		return (payload as ApiResponse<T>).response;
	}

	return payload as T;
}

export function registerAccount(username: string, password: string): Promise<string> {
	return request<string>("/api/v1/auth", {
		method: "POST",
		body: JSON.stringify({ username, password }),
	});
}

export function loginAccount(username: string, password: string): Promise<string> {
	return request<string>("/api/v1/auth/login", {
		method: "POST",
		body: JSON.stringify({ username, password }),
	});
}

export function shortenUrl(url: string, token: string): Promise<UrlDto> {
	const params = new URLSearchParams({ url });
	return request<UrlDto>(
		`/api/v1/url?${params.toString()}`,
		{ method: "POST" },
		token,
	);
}

export function getUserProfile(token: string): Promise<UserProfile> {
	return request<UserProfile>("/api/v1/user", { method: "GET" }, token);
}

export function createUserProfile(
	input: { first_name: string; last_name: string; password: string },
	token: string,
): Promise<UserProfile> {
	return request<UserProfile>(
		"/api/v1/user",
		{
			method: "POST",
			body: JSON.stringify(input),
		},
		token,
	);
}

export function updateUserProfile(
	input: { first_name: string; last_name: string; password: string },
	token: string,
): Promise<UserProfile> {
	return request<UserProfile>(
		"/api/v1/user",
		{
			method: "PUT",
			body: JSON.stringify(input),
		},
		token,
	);
}

export function deleteUserProfile(password: string, token: string): Promise<UserProfile> {
	return request<UserProfile>(
		"/api/v1/user",
		{
			method: "DELETE",
			body: JSON.stringify({ password }),
		},
		token,
	);
}
