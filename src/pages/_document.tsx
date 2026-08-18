import { CssBaseline } from '@nextui-org/react';
import Document, { DocumentContext, Head, Html, Main, NextScript } from 'next/document';
import React from 'react';

class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext) {
    const initialProps = await Document.getInitialProps(ctx);
    return {
      ...initialProps,
      styles: React.Children.toArray([initialProps.styles]),
    };
  }

  render() {
    return (
      <Html lang="en">
        <Head>
          {CssBaseline.flush()}
          <style>{`
            html { font-size: 17px; }
            body {
              font-family: 'DM Mono', monospace;
              line-height: 1.8;
              color: #b0b0b0;
            }
            body * { font-family: inherit; line-height: inherit; }
            p, li, blockquote { font-size: 1rem; line-height: 1.8; color: #a0a0a0; }
            h1 { font-size: 1.8em; color: #d0d0d0; }
            h2 { font-size: 1.4em; color: #c0c0c0; }
            h3 { font-size: 1.15em; color: #b8b8b8; }
            strong { color: #d8d8d8; }
            a { color: #7a9ec2; }
            img { max-width: 100%; height: auto; }
          `}</style>
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
