import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";

import { AuthProvider } from "./context/auth-context";
import Footer from "./footer/footer";
import Header from "./header/header";

import "./globals.css";

const openSans = Open_Sans({
	variable: "--font-open-sans",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Shrink URL",
	description: "Shrink your URLs",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" className={`${openSans.variable} antialiased selection:bg-[#c4ffd9]`}>
			<body className="min-h-screen flex flex-col">
				<AuthProvider>
					<Header />
					<div className="flex-1 flex flex-col">{children}</div>
					<Footer />
				</AuthProvider>
			</body>
		</html>
	);
}
