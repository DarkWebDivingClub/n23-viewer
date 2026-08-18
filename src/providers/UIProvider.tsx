import { createTheme, globalCss, NextUIProvider } from '@nextui-org/react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import React from 'react';

const lightTheme = createTheme({
  type: 'light',
  theme: {
    fonts: {
      sans: "'DM Mono', monospace",
      mono: "'DM Mono', monospace",
    },
  },
});

const darkTheme = createTheme({
  type: 'dark',
  theme: {
    fonts: {
      sans: "'DM Mono', monospace",
      mono: "'DM Mono', monospace",
    },
    colors: {
      foreground: '#b0b0b0',
      text: '#b0b0b0',
    },
  },
});

const globalStyles = globalCss({
  'html, body': {
    fontSize: '18px',
    lineHeight: 1.8,
    fontFamily: "'DM Mono', monospace !important",
  },
  'p, li, span, a, td, th, label, input, textarea, select, button, div': {
    fontFamily: 'inherit !important',
    fontSize: 'inherit',
  },
  'h1': { fontSize: '2em !important', lineHeight: 1.3 },
  'h2': { fontSize: '1.5em !important', lineHeight: 1.4 },
  'h3': { fontSize: '1.25em !important', lineHeight: 1.4 },
  'p, li': { fontSize: '1em !important', lineHeight: 1.8 },
  'img': { maxWidth: '100%', height: 'auto' },
});

type Props = {
  children: JSX.Element;
};

const UIProvider: React.FC<Props> = ({ children }: Props) => {
  globalStyles();

  return (
    <NextThemesProvider
      defaultTheme="system"
      attribute="class"
      value={{
        light: lightTheme.className,
        dark: darkTheme.className,
      }}
    >
      <NextUIProvider>{children}</NextUIProvider>
    </NextThemesProvider>
  );
};

export default UIProvider;
