import type { Metadata } from "next";

import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { SocketProvider } from "@/context/SocketContext";

export const metadata: Metadata = {
    title: "Chat App",
    description: "Full-Stack Chat Application",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="overflow-hidden">
                <AppProvider>
                    <SocketProvider>{children}</SocketProvider>
                </AppProvider>
            </body>
        </html>
    );
}
