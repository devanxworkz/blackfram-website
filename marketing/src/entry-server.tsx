import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { I18nProvider } from './components/I18nProvider';
import { ToastProvider } from './components/Toast';
import { SeoProvider, renderSeoHeadTags, type SeoMetadata } from './lib/seo';

export function render(url: string): { html: string; head: string } {
  const collector: { current?: SeoMetadata } = {};
  const html = renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <SeoProvider collector={collector}>
          <I18nProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </I18nProvider>
        </SeoProvider>
      </StaticRouter>
    </React.StrictMode>,
  );

  return {
    html,
    head: renderSeoHeadTags(collector.current),
  };
}
