// src/components/AlertProvider.tsx
import React, { useState, useRef, useImperativeHandle, forwardRef } from 'react';
import ThemedAlert from './ThemedAlert';

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface AlertConfig {
  title: string;
  message: string;
  buttons?: AlertButton[];
  type?: 'success' | 'error' | 'warning' | 'info';
}

export const AlertProviderRef = forwardRef<any, {}>((_props, ref) => {
  const [visible, setVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState<AlertConfig>({
    title: '',
    message: '',
    buttons: [],
    type: 'info',
  });

  useImperativeHandle(ref, () => ({
    show: (config: AlertConfig) => {
      setAlertConfig(config);
      setVisible(true);
    },
    hide: () => {
      setVisible(false);
    },
  }));

  const handleButtonPress = (button: AlertButton) => {
    if (button.onPress) {
      button.onPress();
    }
    setVisible(false);
  };

  return (
    <ThemedAlert
      visible={visible}
      title={alertConfig.title}
      message={alertConfig.message}
      buttons={alertConfig.buttons?.map((btn) => ({
        ...btn,
        onPress: () => handleButtonPress(btn),
      })) || []}
      type={alertConfig.type || 'info'}
    />
  );
});

AlertProviderRef.displayName = 'AlertProviderRef';
