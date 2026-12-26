import logoUrl from "@/assets/atei-mark.png";
import { certificateUrl, formatIssued, type CertificateDetails } from "@/lib/certificates";

/** A4 landscape at 200 dpi. The same drawing is used on screen and in the PDF. */
export const CERT_WIDTH = 2338;
export const CERT_HEIGHT = 1654;

const INK = "#1B1340";
const PAPER = "#F5F4FF";
const MUTED = "#574F75";
const BLUE = "#4B2BFF";
const PINK = "#FF4FA3";
const YELLOW = "#FFE04A";
const MINT = "#2FDBA0";

const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif';
const BODY = '"DM Sans", system-ui, sans-serif';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function sticker(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, shadow: number) {
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(x + shadow, y + shadow, w, h, r);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

/** Largest font size, up to `max`, at which the text fits the width. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, family: string, max: number, min: number, width: number) {
  let size = max;
  do {
    ctx.font = `${weight} ${size}px ${family}`;
    size -= 2;
  } while (size >= min && ctx.measureText(text).width > width);
}

function seal(ctx: CanvasRenderingContext2D, cx: number, cy: number, kind: string) {
  const star = (dx: number, dy: number) => {
    ctx.beginPath();
    for (let i = 0; i < 40; i++) {
      const r = i % 2 ? 142 : 166;
      const a = (i / 40) * Math.PI * 2;
      ctx.lineTo(cx + dx + r * Math.cos(a), cy + dy + r * Math.sin(a));
    }
    ctx.closePath();
  };
  ctx.lineJoin = "round";
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  star(10, 10);
  ctx.fill();
  ctx.fillStyle = YELLOW;
  star(0, 0);
  ctx.fill();
  ctx.stroke();

  // Hand-drawn tick
  ctx.save();
  ctx.translate(cx, cy - 26);
  ctx.lineCap = "round";
  ctx.lineWidth = 20;
  ctx.strokeStyle = BLUE;
  ctx.beginPath();
  ctx.moveTo(-46, 2);
  ctx.quadraticCurveTo(-26, 18, -12, 38);
  ctx.quadraticCurveTo(14, -20, 54, -48);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = `800 34px ${DISPLAY}`;
  ctx.fillText(kind === "program" ? "Program" : "Course", cx, cy + 62);
  ctx.font = `600 26px ${BODY}`;
  ctx.fillText("completed", cx, cy + 94);
  ctx.textAlign = "left";
}

export async function drawCertificate(canvas: HTMLCanvasElement, cert: CertificateDetails) {
  const [logo] = await Promise.all([
    loadImage(logoUrl),
    // Canvas text falls back silently unless the web fonts are ready first.
    document.fonts.load(`800 100px ${DISPLAY}`, cert.recipient_name),
    document.fonts.load(`400 40px ${BODY}`),
    document.fonts.load(`600 40px ${BODY}`),
  ]);

  canvas.width = CERT_WIDTH;
  canvas.height = CERT_HEIGHT;
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";

  // Board
  ctx.fillStyle = cert.kind === "program" ? BLUE : PAPER;
  ctx.fillRect(0, 0, CERT_WIDTH, CERT_HEIGHT);
  ctx.fillStyle = cert.kind === "program" ? "rgba(255,255,255,0.22)" : "rgba(27,19,64,0.16)";
  for (let x = 22; x < CERT_WIDTH; x += 44) {
    for (let y = 22; y < CERT_HEIGHT; y += 44) {
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Loose cards behind the sheet, like the pile on the home page
  for (const [color, angle] of [[MINT, 0.022], [PINK, -0.02]] as const) {
    ctx.save();
    ctx.translate(CERT_WIDTH / 2, CERT_HEIGHT / 2);
    ctx.rotate(angle);
    sticker(ctx, -1040, -700, 2080, 1400, 56, color, 0);
    ctx.restore();
  }
  sticker(ctx, 130, 126, 2070, 1390, 56, "#FFFFFF", 16);

  const left = 250;
  const width = 1830;

  // Issuer
  sticker(ctx, left, 224, 128, 128, 32, "#FFFFFF", 7);
  ctx.drawImage(logo, left + 22, 246, 84, 84);
  ctx.fillStyle = INK;
  ctx.font = `800 52px ${DISPLAY}`;
  ctx.fillText("Atei DevOps Academy", left + 164, 284);
  ctx.fillStyle = MUTED;
  ctx.font = `400 34px ${BODY}`;
  ctx.fillText("School of advertising & marketing", left + 164, 332);

  // Heading
  ctx.font = `600 34px ${BODY}`;
  const label = "Certificate of completion";
  const labelWidth = ctx.measureText(label).width + 72;
  sticker(ctx, left + width - labelWidth, 250, labelWidth, 76, 38, cert.kind === "program" ? YELLOW : MINT, 6);
  ctx.fillStyle = INK;
  ctx.fillText(label, left + width - labelWidth + 36, 300);

  // Recipient
  ctx.fillStyle = MUTED;
  ctx.font = `400 42px ${BODY}`;
  ctx.fillText("This certificate is awarded to", left, 530);
  ctx.fillStyle = INK;
  fitFont(ctx, cert.recipient_name, 800, DISPLAY, 156, 48, width);
  ctx.fillText(cert.recipient_name, left - 4, 690);
  const underline = Math.min(ctx.measureText(cert.recipient_name).width, width);
  ctx.strokeStyle = PINK;
  ctx.lineCap = "round";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(left, 752);
  ctx.bezierCurveTo(left + underline * 0.25, 722, left + underline * 0.35, 776, left + underline * 0.55, 748);
  ctx.bezierCurveTo(left + underline * 0.72, 726, left + underline * 0.85, 766, left + underline, 742);
  ctx.stroke();

  // Course
  ctx.fillStyle = MUTED;
  ctx.font = `400 42px ${BODY}`;
  ctx.fillText(cert.kind === "program" ? "for completing the" : "for completing the course", left, 868);
  ctx.fillStyle = BLUE;
  fitFont(ctx, cert.title, 800, DISPLAY, 88, 40, width);
  ctx.fillText(cert.title, left - 2, 976);
  ctx.fillStyle = MUTED;
  ctx.font = `400 38px ${BODY}`;
  ctx.fillText(cert.summary, left, 1046);

  // Footer
  ctx.strokeStyle = INK;
  ctx.lineCap = "butt";
  ctx.lineWidth = 5;
  ctx.setLineDash([20, 14]);
  ctx.beginPath();
  ctx.moveTo(left, 1160);
  ctx.lineTo(left + width - 400, 1160);
  ctx.stroke();
  ctx.setLineDash([]);

  const field = (name: string, value: string, x: number, y: number) => {
    ctx.fillStyle = MUTED;
    ctx.font = `400 30px ${BODY}`;
    ctx.fillText(name, x, y);
    ctx.fillStyle = INK;
    ctx.font = `600 38px ${BODY}`;
    ctx.fillText(value, x, y + 50);
  };
  field("Issued", formatIssued(cert.issued_at), left, 1230);
  field("Certificate number", cert.code, left + 560, 1230);
  ctx.fillStyle = MUTED;
  const verify = `Check this certificate at ${certificateUrl(cert.code)}`;
  fitFont(ctx, verify, 400, BODY, 30, 20, width - 400);
  ctx.fillText(verify, left, 1380);

  seal(ctx, left + width - 170, 1230, cert.kind);
}

const fileName = (cert: CertificateDetails, ext: string) =>
  `${cert.title} certificate - ${cert.recipient_name}.${ext}`.replace(/[\\/:*?"<>|]/g, "");

export async function downloadPdf(canvas: HTMLCanvasElement, cert: CertificateDetails) {
  const { default: JsPDF } = await import("jspdf");
  const doc = new JsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  doc.setProperties({ title: `${cert.title}: certificate of completion`, subject: `Awarded to ${cert.recipient_name}`, author: "Atei DevOps Academy" });
  doc.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 297, 210);
  const mm = 297 / CERT_WIDTH;
  doc.link(250 * mm, 1345 * mm, 1430 * mm, 50 * mm, { url: certificateUrl(cert.code) });
  doc.save(fileName(cert, "pdf"));
}

export function downloadPng(canvas: HTMLCanvasElement, cert: CertificateDetails) {
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = fileName(cert, "png");
  a.click();
}
