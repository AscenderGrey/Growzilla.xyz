import Head from 'next/head';
import '@/styles/growzilla-bot.css';
import GrowzillaBotLanding from '@/components/reels/GrowzillaBotLanding';

export default function Home() {

  return (
    <>
      <Head>
        <title>GrowzillaBot · Your content sidekick on WhatsApp</title>
        <meta
          name="description"
          content="Tell me what you’re building, and I’ll help you find ideas, shape your posts, and keep your content moving in chat."
        />
        <meta name="robots" content="index, follow" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://growzilla.xyz" />
        <meta
          property="og:title"
          content="GrowzillaBot · Your content sidekick on WhatsApp"
        />
        <meta property="og:description" content="Tell me what you’re building, and I’ll help you find ideas, shape your posts, and keep your content moving in chat." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="GrowzillaBot · Your content sidekick on WhatsApp" />
        <meta name="twitter:description" content="Tell me what you’re building, and I’ll help you find ideas, shape your posts, and keep your content moving in chat." />
        <meta name="theme-color" content="#0A0A0B" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <GrowzillaBotLanding />
    </>
  );
}
