import React, { useEffect, useRef } from 'react';
import { acquireScrollLock } from '../../utils/scrollLock';

export default function NativeDialog({
  open,
  onClose,
  className = 'native-dialog',
  ariaLabelledBy,
  ariaLabel,
  lightDismiss = true,
  children
}) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    if (!open) return undefined;
    return acquireScrollLock();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose?.();
    };

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      if (!lightDismiss) return;
      pressedOutsideRef.current = isOutside(e);
    };

    const handlePointerUp = (e) => {
      if (!lightDismiss) return;
      if (pressedOutsideRef.current && isOutside(e)) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [lightDismiss, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className={className}
      closedby={lightDismiss ? 'any' : 'closerequest'}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
    >
      {children}
    </dialog>
  );
}
