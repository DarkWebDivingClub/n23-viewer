import { Navbar, Spacer } from '@nextui-org/react';
import { useAtomValue } from 'jotai';
import React from 'react';

import { siteNameAtom } from '@/state/config';
import SiteName from './SiteName';
import ToggleTheme from './ToggleTheme';

type Props = {};

const Header: React.FC<Props> = (props: Props) => {
  const siteName = useAtomValue(siteNameAtom);

  return (
    <>
      <Navbar shouldHideOnScroll isBordered={true} variant="sticky">
        <Navbar.Brand>
          <SiteName name={siteName || ''} />
        </Navbar.Brand>
        <Navbar.Content></Navbar.Content>
        <Navbar.Content>
          <ToggleTheme />
        </Navbar.Content>
      </Navbar>
      <Spacer y={2} />
    </>
  );
};

export default Header;
