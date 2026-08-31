import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(
    'https://yunnan-huadian-kunming-office.yxf520306.chatgpt.site',
  ),
  title: '云南华电昆明发电有限公司办公楼｜3D 展示',
  description:
    '依据实拍正面重建的云南华电昆明发电有限公司办公楼交互式三维展示。',
  openGraph: {
    title: '云南华电昆明发电有限公司办公楼｜3D 展示',
    description: '正面实拍复原 · 交互式 3D 展示',
    type: 'website',
    locale: 'zh_CN',
    url: '/',
    images: [
      {
        url: '/og.png',
        width: 1728,
        height: 918,
        alt: '云南华电昆明发电有限公司办公楼 3D 展示',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '云南华电昆明发电有限公司办公楼｜3D 展示',
    description: '正面实拍复原 · 交互式 3D 展示',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
