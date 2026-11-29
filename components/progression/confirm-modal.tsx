"use client";

import { Modal, PrimaryButton, SecondaryButton } from "./modal";

export function ConfirmModal({
  title,
  message,
  image,
  confirmLabel,
  pending,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  image: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Annuler</SecondaryButton>
          <PrimaryButton danger disabled={pending} onClick={onConfirm}>
            {pending ? "Suppression…" : confirmLabel}
          </PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <img src={image} alt="" className="size-24 rounded-full object-cover" />
        <p>{message}</p>
      </div>
    </Modal>
  );
}
