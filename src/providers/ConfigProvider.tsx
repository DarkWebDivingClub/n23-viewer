import { Loading } from '@nextui-org/react';
import { useSetAtom } from 'jotai';
import React, { useEffect, useState } from 'react';

import { configAtom, RuntimeConfig } from '@/state/config';

type Props = {
  children: JSX.Element;
};

const ConfigProvider: React.FC<Props> = ({ children }: Props) => {
  const setConfig = useSetAtom(configAtom);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch('/api/config')
      .then((res) => res.json())
      .then((data: RuntimeConfig) => {
        setConfig(data);
        setReady(true);
      });
  }, [setConfig]);

  if (!ready) {
    return <Loading />;
  }

  return <>{children}</>;
};

export default ConfigProvider;
