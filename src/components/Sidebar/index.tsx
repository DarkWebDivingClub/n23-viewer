import { Link, Spacer, Text } from '@nextui-org/react';
import dayjs from 'dayjs';
import { useAtomValue } from 'jotai';
import React from 'react';
import { useProfile } from 'nostr-react';

import { adminPubkeyAtom } from '@/state/config';
import { postsAtom } from '@/state/nostr';

type Props = {};

const Sidebar: React.FC<Props> = (props: Props) => {
  const adminPubkey = useAtomValue(adminPubkeyAtom);
  const { data: userData } = useProfile({ pubkey: adminPubkey });
  const posts = useAtomValue(postsAtom);

  const sortedPosts = [...posts].sort((a, b) => b.published_at - a.published_at);
  // Skip the latest post (it's already displayed as main content)
  const otherPosts = sortedPosts.slice(1);

  return (
    <div>
      {/* Author bio */}
      <div>
        <Text h4>{userData?.display_name || userData?.name}</Text>
        {userData?.name && (
          <Text color="#888" size={14}>
            @{userData.name}
          </Text>
        )}
        {userData?.about && (
          <>
            <Spacer y={0.5} />
            <Text size={14}>{userData.about}</Text>
          </>
        )}
      </div>

      {/* Other posts */}
      {otherPosts.length > 0 && (
        <>
          <Spacer y={1.5} />
          <Text h4>Posts</Text>
          {otherPosts.map((post) => (
            <div key={post.id} style={{ marginBottom: '12px' }}>
              <Link href={`/post/${post.slug}`} css={{ display: 'block' }}>
                <Text size={14} css={{ lineHeight: 1.3 }}>
                  {post.title}
                </Text>
              </Link>
              <Text color="#888" size={12}>
                {dayjs.unix(post.published_at).format('MMM D, YYYY')}
              </Text>
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default Sidebar;
