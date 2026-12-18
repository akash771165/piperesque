import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Console | PipeResque",
  description: "Protected company administration, SEO metadata, and content management console.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-900"
      style={{ fontFamily: '"Arial", system-ui, sans-serif' }}
    >
      {children}
    </div>
  );
}
