import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.status(200).json({
    relay: process.env.NEXT_PUBLIC_RELAY || '',
    siteName: process.env.NEXT_PUBLIC_NAME || '',
    footerCopyright: process.env.NEXT_PUBLIC_FOOTER_COPYRIGHT || '',
    rssEnabled: process.env.NEXT_PUBLIC_RSS === 'true',
    hideSidebar: process.env.NEXT_PUBLIC_HIDE_SIDEBAR === 'true',
    adminPubkey: process.env.NEXT_PUBLIC_ADMIN || '',
    siteUrl: process.env.NEXT_PUBLIC_URL || '',
  });
}
