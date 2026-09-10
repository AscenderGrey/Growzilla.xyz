import Head from 'next/head';
import '@/styles/reels.css';
import ReelsLanding from '@/components/reels/ReelsLanding';

export default function ReelsPage() {
  return <>
    <Head>
      <title>Growzilla · Turn recordings into content</title>
      <meta name="description" content="Upload one recording and get your first five reels free." />
      <meta name="robots" content="index, follow" />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://growzilla.xyz/reels" />
      <meta property="og:title" content="Growzilla · Turn recordings into content" />
      <meta property="og:description" content="Upload one recording and get your first five reels free." />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="theme-color" content="#0A0A0B" />
    </Head>
    <ReelsLanding />
  </>;
}
