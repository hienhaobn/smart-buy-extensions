import type { Metadata, Viewport } from "next";
import "./globals.css";
import Link from "next/link";
import { Compass, Bookmark, Cpu, Sparkles } from "lucide-react";

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover"
};

export const metadata: Metadata = {
  title: "RẻChưa? | Lịch sử giá & So sánh giá sàn TMĐT Việt Nam",
  description: "Highlight giá bất kỳ trên web để so sánh giá và tra cứu lịch sử dao động giá của Shopee, Tiki, Lazada, Amazon ngay lập tức. Mua sắm thông thái cùng RẻChưa?",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "RẻChưa?",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🏷️</text></svg>" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(reg) {
                    console.log('SW registered successfully:', reg.scope);
                  }, function(err) {
                    console.log('SW registration failed:', err);
                  });
                });
              }
            `
          }}
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col justify-between select-none">
        {/* Background blobs for premium glassmorphism glow */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-brand-900/20 blur-[120px] pointer-events-none -z-10 animate-orb" />
        <div className="absolute bottom-[20%] right-[-10%] w-[40%] aspect-square rounded-full bg-emerald-900/10 blur-[120px] pointer-events-none -z-10 animate-orb-delayed" />

        {/* Global Navbar */}
        <header className="sticky top-0 z-50 glass-panel border-b border-white/5 transition-all duration-300">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <span className="text-2xl text-violet-500 font-bold font-display tracking-tight flex items-center gap-1 group-hover:scale-105 transition-transform duration-200">
                🏷️ Rẻ<span className="text-emerald-400">Chưa?</span>
              </span>
              <span className="hidden md:inline-block text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 font-medium border border-violet-500/20 uppercase tracking-widest">
                AI Beta
              </span>
            </Link>

            {/* Navigation links */}
            <nav className="flex items-center gap-1 md:gap-4">
              <Link
                href="/"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all duration-200"
              >
                <Compass className="w-4 h-4 text-violet-400" />
                <span>Khám phá</span>
              </Link>
              
              <Link
                href="/tracker"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all duration-200"
              >
                <Bookmark className="w-4 h-4 text-emerald-400" />
                <span>Theo dõi</span>
              </Link>

              <span className="h-4 w-px bg-white/10 hidden sm:inline" />

              <a
                href="#download-extension"
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-neon transition-all duration-300 hover:-translate-y-0.5"
              >
                <Cpu className="w-3.5 h-3.5" />
                Tải Extension
              </a>
            </nav>
          </div>
        </header>

        {/* Core Layout Main Component */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 relative z-10">
          {children}
        </main>

        {/* Global Footer */}
        <footer className="w-full border-t border-white/5 bg-darkbg/90 mt-12 py-8 relative z-10">
          <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
            <div className="flex flex-col items-center md:items-start gap-1">
              <span className="font-display font-bold text-slate-300 flex items-center gap-1">
                🏷️ RẻChưa?
              </span>
              <p className="text-xs text-slate-500 text-center md:text-left">
                Mua sắm thông minh hơn. Không bao giờ bị lừa bởi "giá ảo".
              </p>
            </div>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-slate-300 transition-colors">Điều khoản</a>
              <a href="#" className="hover:text-slate-300 transition-colors">Chính sách bảo mật</a>
              <a href="https://github.com" target="_blank" className="hover:text-slate-300 transition-colors flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" /> Extension Github
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
