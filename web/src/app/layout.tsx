import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ToastProvider } from "@/components/ui/Toast";
import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
	weight: ["600", "700", "800"],
	subsets: ["latin"],
	variable: "--font-poppins",
});

export const metadata: Metadata = {
	title: "La Maison — Fine Dining & Online Ordering",
	description:
		"Experience exquisite cuisine at La Maison. Browse our menu, book a table, or order online for delivery and takeaway.",
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" className={`${inter.variable} ${poppins.variable}`}>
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
