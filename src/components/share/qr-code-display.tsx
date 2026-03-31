"use client";

import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import Button from "@/components/ui/button";
import { toast } from "sonner";

export default function QrCodeDisplay({ url }: { url: string }) {
  const svgRef = useRef<HTMLDivElement>(null);

  const downloadPng = () => {
    const svg = svgRef.current?.querySelector("svg");
    if (!svg) {
      toast.error("No se encontró el QR");
      return;
    }
    const serializer = new XMLSerializer();
    const src = serializer.serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    const svgBlob = new Blob([src], { type: "image/svg+xml;charset=utf-8" });
    const u = URL.createObjectURL(svgBlob);
    img.onload = () => {
      canvas.width = img.width + 32;
      canvas.height = img.height + 32;
      if (ctx) {
        ctx.fillStyle = "#0a0a0a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 16, 16);
      }
      URL.revokeObjectURL(u);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "mantto-qr.png";
        a.click();
        URL.revokeObjectURL(a.href);
        toast.success("QR descargado");
      });
    };
    img.src = u;
  };

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div ref={svgRef} className="rounded-2xl bg-mantto-bg p-4">
        <QRCodeSVG
          value={url}
          size={200}
          bgColor="transparent"
          fgColor="#ffffff"
          level="M"
          includeMargin={false}
        />
      </div>
      <p className="text-center text-xs text-mantto-text-tertiary break-all px-2">{url}</p>
      <Button type="button" variant="secondary" onClick={downloadPng}>
        Descargar PNG
      </Button>
    </div>
  );
}
