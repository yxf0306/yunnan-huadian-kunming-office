import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '云南华电昆明发电有限公司办公楼｜3D 展示',
  description:
    '依据实拍正面重建的云南华电昆明发电有限公司办公楼交互式三维展示。',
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
