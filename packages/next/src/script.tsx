import Script from 'next/script';

export interface PulseScriptProps {
  src?: string;
  endpoint?: string;
  apiKey?: string;
  strategy?: 'afterInteractive' | 'lazyOnload';
}

export function PulseScript({
  src = '/_pulse/sdk.js',
  endpoint = '/api/events',
  apiKey,
  strategy = 'afterInteractive',
}: PulseScriptProps) {
  return (
    <>
      <Script src={src} strategy={strategy} />
      <Script
        id="pulse-init"
        strategy={strategy}
        dangerouslySetInnerHTML={{
          __html: `
            window.__PULSE_CONFIG__ = ${JSON.stringify({ endpoint, apiKey })};
          `,
        }}
      />
    </>
  );
}
