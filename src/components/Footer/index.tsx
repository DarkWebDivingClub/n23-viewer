import { Container, Link, Spacer } from '@nextui-org/react';
import { useAtomValue } from 'jotai';
import React from 'react';
import { MdRssFeed } from 'react-icons/md';

import { footerCopyrightAtom, rssEnabledAtom } from '@/state/config';

type Props = {};

const Footer: React.FC<Props> = (props: Props) => {
  const footerCopyright = useAtomValue(footerCopyrightAtom);
  const rssEnabled = useAtomValue(rssEnabledAtom);

  return (
    <>
      <Spacer y={2} />
      <hr
        style={{
          height: '2px',
        }}
      />
      <Spacer y={1} />
      <Container css={{ d: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>{footerCopyright}</div>

        {rssEnabled && (
          <Link href="/feed" target={'_blank'}>
            <MdRssFeed color="#ee802f" size="30px" />
          </Link>
        )}
      </Container>
      <Spacer y={1} />
    </>
  );
};

export default Footer;
