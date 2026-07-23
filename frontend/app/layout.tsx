import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Sistem Kegiatan Kampus",
    description: "Sistem Pendaftaran dan Pengelolaan Kegiatan Kampus",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="id">
            <body>{children}</body>
        </html>
    );
}
