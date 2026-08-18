import { Container, Loading, Spacer } from '@nextui-org/react';
import { useAtomValue } from 'jotai';
import { useRouter } from 'next/router';
import React, { Suspense } from 'react';

import Content from '@/components/Post/Content';
import Info from '@/components/Post/Info';
import Title from '@/components/Post/Title';
import { useGetPosts } from '@/hooks/useGetPosts';
import { Filter } from '@/interfaces/nostr/filter';
import { postsAtom } from '@/state/nostr';

const Article: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const posts = useAtomValue(postsAtom);

  const filter: Filter = { type: 'post', value: id?.toString() || '' };
  const { isLoading } = useGetPosts({ filter });

  if (!id || isLoading) {
    return <Loading />;
  }

  if (!posts.length) {
    return <></>;
  }

  const post = posts[0];

  return (
    <Container>
      <Title title={post.title} image={post.image} />
      <Spacer y={1} />
      <Suspense fallback={<Loading />}>
        <Info author={post.author} date={post.published_at} content={post.content} id={post.id} />
      </Suspense>
      <Spacer y={2} />
      <Content content={post.content} aRefs={post.aRefs} eRefs={post.eRefs} pRefs={post.pRefs} />
    </Container>
  );
};

export default Article;
