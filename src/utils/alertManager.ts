// src/utils/alertManager.ts
import React from 'react';

interface AlertConfig {
  title: string;
  message: string;
  buttons?: Array<{
    text: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
  }>;
  type?: 'success' | 'error' | 'warning' | 'info';
}

// Global alert state management
let alertRef: any = null;

export const setAlertRef = (ref: any) => {
  alertRef = ref;
};

export const showAlert = (config: AlertConfig) => {
  if (alertRef) {
    alertRef.show(config);
  }
};

export const showSuccessAlert = (title: string, message: string, onDismiss?: () => void) => {
  showAlert({
    type: 'success',
    title,
    message,
    buttons: [
      {
        text: 'Mengerti',
        onPress: onDismiss,
      },
    ],
  });
};

export const showErrorAlert = (title: string, message: string, onDismiss?: () => void) => {
  showAlert({
    type: 'error',
    title,
    message,
    buttons: [
      {
        text: 'Mengerti',
        onPress: onDismiss,
      },
    ],
  });
};

export const showWarningAlert = (
  title: string,
  message: string,
  onConfirm?: () => void,
  onCancel?: () => void
) => {
  showAlert({
    type: 'warning',
    title,
    message,
    buttons: [
      {
        text: 'Batal',
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: 'Lanjutkan',
        style: 'default',
        onPress: onConfirm,
      },
    ],
  });
};

export const showDeleteConfirmAlert = (onConfirm: () => void, onCancel?: () => void) => {
  showAlert({
    type: 'error',
    title: 'Hapus Tugas',
    message: 'Apakah Anda yakin ingin menghapus tugas ini? Tindakan ini tidak dapat dibatalkan.',
    buttons: [
      {
        text: 'Batal',
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: onConfirm,
      },
    ],
  });
};
