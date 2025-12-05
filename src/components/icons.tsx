import type { SVGProps } from "react";

export function EthereumIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M12 1.75l-6.25 10.5L12 17l6.25-4.75L12 1.75zM5.75 13.25L12 22.25l6.25-9-6.25 4.75-6.25-4.75z" />
    </svg>
  );
}

export function SolanaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M4.68 15.63h14.64v-2.01H4.68zm0-4.29h14.64v-2.01H4.68zm0-4.28h14.64V5.05H4.68zM3 20.25V3.75c0-.41.34-.75.75-.75h16.5c.41 0 .75.34.75.75v16.5c0 .41-.34.75-.75.75H3.75c-.41 0-.75-.34-.75-.75z"/>
    </svg>
  );
}

export function UsdcIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2.5-11H12v2.5h-2.5zm0 3.5H12V16h-2.5zm3.5-3.5h2.5V11h-2.5zm1.5 5.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
        </svg>
    );
}

export function QrCodeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 256 256" {...props}>
      <rect width="256" height="256" fill="none"></rect>
      <rect x="48" y="48" width="48" height="48" rx="8" fill="currentColor"></rect>
      <rect x="48" y="160" width="48" height="48" rx="8" fill="currentColor"></rect>
      <rect x="160" y="48" width="48" height="48" rx="8" fill="currentColor"></rect>
      <rect x="112" y="112" width="32" height="32" rx="4" fill="currentColor"></rect>
      <rect x="160" y="112" width="32" height="32" rx="4" fill="currentColor"></rect>
      <rect x="112" y="160" width="32" height="32" rx="4" fill="currentColor"></rect>
      <rect x="160" y="160" width="32" height="32" rx="4" fill="currentColor"></rect>
      <rect x="112" y="48" width="32" height="32" rx="4" fill="currentColor"></rect>
      <rect x="48" y="112" width="32" height="32" rx="4" fill="currentColor"></rect>
    </svg>
  );
}
