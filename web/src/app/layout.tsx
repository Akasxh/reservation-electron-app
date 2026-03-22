import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ToastProvider } from "@/components/ui/Toast";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	title: "La Maison — Fine Dining & Online Ordering",
	description:
		"Experience exquisite cuisine at La Maison. Browse our menu, book a table, or order online for delivery and takeaway.",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en">
			<head>
				<link
					href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700;800&display=swap"
					rel="stylesheet"
				/>
			</head>
			<body className="min-h-screen flex flex-col antialiased">
				<ToastProvider>
					<Header />
					<main className="flex-1">{children}</main>
					<Footer />
				</ToastProvider>
			</body>
		</html>
	);
}
