import "./globals.css";

export const metadata = {
  title: "Expense Tracker",
  description: "Track income & expenses with Supabase",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}
