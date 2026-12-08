import type { PropsWithChildren } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/shadcn/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/shadcn/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/cn";
import { Text } from "./text";

export type BottomSheetProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  /** Allow closing by tapping the backdrop, pressing Escape or swiping down. */
  dismissible?: boolean;
  className?: string;
}>;

/**
 * Koffito sheet: a bottom drawer (vaul) on phones, a centered dialog on wider screens,
 * where a sheet sliding up from the bottom of a desktop window feels out of place.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  description,
  dismissible = true,
  className,
  children,
}: BottomSheetProps) {
  const isMobile = useIsMobile();
  const onOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  if (!isMobile) {
    const block = (event: Event) => {
      if (!dismissible) event.preventDefault();
    };
    return (
      <Dialog open={visible} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-w-lg"
          onEscapeKeyDown={block}
          onPointerDownOutside={block}
          onInteractOutside={block}
          aria-describedby={undefined}>
          <div className={cn("max-h-[85vh] overflow-y-auto overscroll-contain rounded-[32px] bg-surface p-6 shadow-raised no-scrollbar", className)}>
            {title || description ? (
              <div className="mb-4 gap-1">
                {title && (
                  <DialogTitle asChild>
                    <Text variant="title">{title}</Text>
                  </DialogTitle>
                )}
                {description && (
                  <DialogDescription asChild>
                    <Text tone="muted">{description}</Text>
                  </DialogDescription>
                )}
              </div>
            ) : (
              <DialogTitle className="sr-only">Sheet</DialogTitle>
            )}
            {children}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={visible} dismissible={dismissible} onOpenChange={onOpenChange}>
      <DrawerContent aria-describedby={undefined} className={cn("max-w-xl overflow-y-auto no-scrollbar", className)}>
        {title || description ? (
          <div className="mb-4 gap-1">
            {title && (
              <DrawerTitle asChild>
                <Text variant="title">{title}</Text>
              </DrawerTitle>
            )}
            {description && (
              <DrawerDescription asChild>
                <Text tone="muted">{description}</Text>
              </DrawerDescription>
            )}
          </div>
        ) : (
          <DrawerTitle className="sr-only">Sheet</DrawerTitle>
        )}
        {children}
      </DrawerContent>
    </Drawer>
  );
}
