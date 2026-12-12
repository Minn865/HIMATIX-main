import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function TicketQr({ value, size = 208 }: { value: string; size?: number }) {
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(value, { width: size * 2, margin: 1, errorCorrectionLevel: 'M' })
      .then((dataUrl) => {
        if (active) {
          setSource(dataUrl);
        }
      })
      .catch(() => {
        if (active) {
          setSource(null);
        }
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!source) {
    return (
      <div
        className="animate-pulse rounded-xl border border-ink/10 bg-ink/5"
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={source}
      width={size}
      height={size}
      alt="Kode QR tiket"
      className="rounded-xl bg-white p-1"
    />
  );
}
