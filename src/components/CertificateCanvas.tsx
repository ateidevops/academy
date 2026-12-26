import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { CERT_HEIGHT, CERT_WIDTH, drawCertificate } from "@/lib/drawCertificate";
import { formatIssued, type CertificateDetails } from "@/lib/certificates";

/** The certificate itself. The ref gives access to the full-size canvas for downloads. */
const CertificateCanvas = forwardRef<HTMLCanvasElement, { cert: CertificateDetails; className?: string; onReady?: () => void }>(
  function CertificateCanvas({ cert, className, onReady }, ref) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [failed, setFailed] = useState(false);
    useImperativeHandle(ref, () => canvas.current!);

    useEffect(() => {
      let cancelled = false;
      setFailed(false);
      drawCertificate(canvas.current!, cert)
        .then(() => !cancelled && onReady?.())
        .catch(() => !cancelled && setFailed(true));
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cert.code, cert.recipient_name, cert.title]);

    return (
      <>
        <canvas
          ref={canvas}
          width={CERT_WIDTH}
          height={CERT_HEIGHT}
          role="img"
          aria-label={`Certificate of completion for ${cert.title}, awarded to ${cert.recipient_name} on ${formatIssued(cert.issued_at)}. Certificate number ${cert.code}.`}
          className={cn("block h-auto w-full", className)}
        />
        {failed && <p className="p-4 text-sm text-destructive">The certificate image couldn't load. Reload the page to try again.</p>}
      </>
    );
  },
);

export default CertificateCanvas;
