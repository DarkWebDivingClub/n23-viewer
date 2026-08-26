import { useGetPosts } from '@/hooks/useGetPosts';
import { Container, Grid, Loading, Spacer } from '@nextui-org/react';
import { useAtomValue } from 'jotai';
import React, { Suspense } from 'react';

import { Filter } from '@/interfaces/nostr/filter';
import { createRss } from '@/services/createRss';
import { rssEnabledAtom } from '@/state/config';
import { postsAtom } from '@/state/nostr';
import Content from '@/components/Post/Content';
import Info from '@/components/Post/Info';
import Title from '@/components/Post/Title';
import Item from './Item';

type Props = {
  filter: Filter;
};

const Blog: React.FC<Props> = ({ filter }: Props) => {
  const posts = useAtomValue(postsAtom);
  const rssEnabled = useAtomValue(rssEnabledAtom);

  const savePosts = async () => {
    await createRss(posts);
  };

  if (rssEnabled && posts.length && !filter.type) {
    savePosts();
  }

  const { isLoading } = useGetPosts({ filter });

  if (isLoading) {
    return (
      <>
        <Loading />
      </>
    );
  }

  const sortedPosts = [...posts].sort((a, b) => b.published_at - a.published_at);
  const [latest, ...rest] = sortedPosts;

  return (
    <>
      {latest && (
        <Container>
          <Title title={latest.title} image={latest.image} />
          <Spacer y={1} />
          <Suspense fallback={<Loading />}>
            <Info author={latest.author} date={latest.published_at} content={latest.content} id={latest.id} />
          </Suspense>
          <Spacer y={2} />
          <Content content={latest.content} aRefs={latest.aRefs} eRefs={latest.eRefs} pRefs={latest.pRefs} />
        </Container>
      )}
      {rest.length > 0 && (
        <>
          <Spacer y={3} />
          <Grid.Container gap={2}>
            {rest.map((post) => (
              <Grid xs={12} sm={6} key={post.id}>
                <Suspense fallback={<Loading />}>
                  <Item post={post} />
                </Suspense>
              </Grid>
            ))}
          </Grid.Container>
        </>
      )}
    </>
  );
};

export default Blog;
