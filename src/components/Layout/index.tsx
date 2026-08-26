import { Container } from '@nextui-org/react';
import { useAtomValue } from 'jotai';
import React from 'react';
import Footer from '../Footer';

import { hideSidebarAtom } from '@/state/config';
import Header from '../Header';
import WithoutSidebar from './WithoutSidebar';
import WithSidebar from './WithSidebar';

type Props = {
  children: JSX.Element;
};

const Layout: React.FC<Props> = ({ children }: Props) => {
  const hideSidebar = useAtomValue(hideSidebarAtom);

  return (
    <Container css={{ maxWidth: 1440, margin: '0 auto', padding: 0 }}>
      <Header />
      {hideSidebar ? (
        <WithoutSidebar>{children}</WithoutSidebar>
      ) : (
        <WithSidebar>{children}</WithSidebar>
      )}
      <Footer />
    </Container>
  );
};

export default Layout;
