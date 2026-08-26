import { DM_Mono } from 'next/font/google';
import Head from 'next/head';
import { useAtomValue } from 'jotai';

import Blog from '@/components/Blog';
import { defaultFilter } from '@/constants/defaultValues';
import { Filter } from '@/interfaces/nostr/filter';
import { rssEnabledAtom } from '@/state/config';

const dmMono = DM_Mono({ weight: ['300', '400', '500'], subsets: ['latin'] });

type Props = {
  embedded: boolean;
  filter?: Filter;
};

export default function Home({ filter = defaultFilter, embedded = false }: Props) {
  const rssEnabled = useAtomValue(rssEnabledAtom);

  return (
    <>
      <Head>
        <title>Written</title>
        <meta name="description" content="Written" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {rssEnabled && (
          <link rel="alternate" type="application/rss+xml" title="RSS feed" href="/feed" />
        )}
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main style={{ flex: 1 }} className={dmMono.className}>
        <Blog filter={filter} />
      </main>
    </>
  );
}
