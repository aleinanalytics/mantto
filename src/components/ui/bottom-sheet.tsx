"use client";

import { Drawer } from "vaul";
import { cn } from "@/lib/utils/cn";

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export default function BottomSheet({
  open,
  onOpenChange,
  title,
  children,
  className,
}: BottomSheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} shouldScaleBackground>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/60" style={{ backdropFilter: "blur(4px)" }} />
        <Drawer.Content
          className={cn(
            "fixed bottom-0 left-0 right-0 z-50 flex flex-col",
            "rounded-t-sheet border-t border-mantto-glass-border",
            "max-h-[92dvh] outline-none",
            className
          )}
          style={{
            background: "rgba(17,17,17,0.95)",
            backdropFilter: "blur(72px)",
            WebkitBackdropFilter: "blur(72px)",
          }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-1 shrink-0">
            <div className="w-10 h-1 rounded-full bg-mantto-border" />
          </div>

          {/* Title */}
          <div className="px-6 py-3 border-b border-mantto-border shrink-0">
            <Drawer.Title className="text-lg font-semibold text-mantto-text-primary">
              {title}
            </Drawer.Title>
          </div>

          {/* Content */}
          <div className="overflow-y-auto flex-1 px-6 py-4"
            style={{ paddingBottom: "max(env(safe-area-inset-bottom), 24px)" }}
          >
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
