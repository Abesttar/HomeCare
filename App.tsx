import React, { useRef } from 'react';
import { View } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { AlertProviderRef } from './src/components/AlertProvider';
import { setAlertRef } from './src/utils/alertManager';

export default function App() {
  const alertRef = useRef(null);

  React.useEffect(() => {
    if (alertRef.current) {
      setAlertRef(alertRef.current);
    }
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <AppNavigator />
      <AlertProviderRef ref={alertRef} />
    </View>
  );
}
