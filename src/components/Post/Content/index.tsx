import { Container } from '@nextui-org/react';
import { nip19 } from 'nostr-tools';
import React, { useEffect, useState } from 'react';
import { useRemark } from 'react-remark';

import DoLink from '@/components/General/DoLink';
import { useUpdateContent } from '@/hooks/useUpdateContent';
import { Refs } from '@/interfaces/posts/post';

type Props = {
  content: string;
  aRefs?: Refs[];
  eRefs?: Refs[];
  pRefs?: Refs[];
};

const Content: React.FC<Props> = ({ content, pRefs, eRefs, aRefs }: Props) => {
  const [reactContent, setMarkdownSource] = useRemark();
  pRefs?.forEach((pRef) => {
    const search = `#[${pRef.pos}]`;

    content = content.replace(search, `[${pRef.value}](nostr:${nip19.npubEncode(pRef.value)})`);
  });
  eRefs?.forEach((eRef) => {
    const search = `#[${eRef.pos}]`;

    content = content.replace(search, `[${eRef.value}]`);
  });
  aRefs?.forEach((aRef) => {
    const custom = aRef.value.split(':');
    const search = `#[${aRef.pos}]`;

    content = content.replace(search, `[${custom[2]}]`);
  });
  const [output, setOutput] = useState(content);

  useUpdateContent({ output, setOutput, aRefs, pRefs, eRefs });

  useEffect(() => {
    setMarkdownSource(output);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [output]);

  return (
    <Container css={{
      overflowWrap: 'break-word',
      fontSize: '18px',
      lineHeight: 1.8,
      fontFamily: "'DM Mono', monospace",
      '& p': { fontSize: '18px', lineHeight: 1.8, marginBottom: '1.2em' },
      '& li': { fontSize: '18px', lineHeight: 1.8 },
      '& h1': { fontSize: '2em', lineHeight: 1.3, marginTop: '1.5em', marginBottom: '0.5em' },
      '& h2': { fontSize: '1.5em', lineHeight: 1.4, marginTop: '1.5em', marginBottom: '0.5em' },
      '& h3': { fontSize: '1.25em', lineHeight: 1.4, marginTop: '1.3em', marginBottom: '0.4em' },
      '& img': { maxWidth: '100%', height: 'auto' },
      '& a': { fontSize: 'inherit' },
    }}>
      {reactContent && <DoLink>{reactContent}</DoLink>}
    </Container>
  );
};

export default Content;
