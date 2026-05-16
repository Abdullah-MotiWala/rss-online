export const metadata = {
  title: "RSS Feed Proxy",
  description: "Vercel proxy for Cloudflare-protected RSS feeds",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
