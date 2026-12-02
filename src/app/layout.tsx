import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import Toast from '@/components/common/Toast';
import LoginModal from '@/components/auth/LoginModal';
import SearchOverlay from '@/components/search/SearchOverlay';
import PromptDetailModal from '@/components/prompt/PromptDetailModal';

export const metadata: Metadata = {
  title: 'Pikit - AI Prompt Archive',
  description: 'Collect and search AI image prompts from Instagram',
  icons: {
    icon: [
      {
        url: '/symbol48.png',
        sizes: '48x48',
        type: 'image/png',
      },
    ],
  },
  openGraph: {
    title: "Pikit - AI Prompt Archive",
    description: "인스타그램 AI 이미지 프롬프트 아카이브",
    url: "https://pikit.life",
    siteName: "Pikit",
    images: [
      {
        url: "https://pikit.life/OG_pikit_logo.png",
        width: 1200,
        height: 630,
        alt: "Pikit",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* 밝은/어두운 화면: 저장된 값을 그리기 전에 먼저 적용 (기본은 어두운 화면) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('pikit-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        {/* Google tag (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-RWVV2ST96Z"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-RWVV2ST96Z');
            `,
          }}
        />
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased">
        <Header />
        <main className="flex flex-1 flex-col [&>*]:w-full">{children}</main>
        <Footer />
        <SearchOverlay />
        <PromptDetailModal />
        <LoginModal />
        <Toast />
      </body>
    </html>
  );
}
