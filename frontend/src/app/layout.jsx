import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";

export const metadata = {
  title: "Leadgpt — Mini Bulk Outreach Platform",
  description:
    "Manage Nylas-connected mailboxes, multi-step email campaigns, and inbound replies.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-slate-900 font-sans">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
