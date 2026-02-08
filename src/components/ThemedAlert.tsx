import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

interface ThemedAlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface ThemedAlertProps {
  visible: boolean;
  title: string;
  message: string;
  buttons: ThemedAlertButton[];
  type?: 'success' | 'error' | 'warning' | 'info';
}

const { width } = Dimensions.get('window');

const getTypeConfig = (type: string) => {
  switch (type) {
    case 'success':
      return {
        icon: 'check-circle',
        colors: ['#10B981', '#059669'],
        bgColor: '#ECFDF5',
        borderColor: '#A7F3D0',
        iconColor: '#10B981',
      };
    case 'error':
      return {
        icon: 'alert-circle',
        colors: ['#EF4444', '#DC2626'],
        bgColor: '#FEF2F2',
        borderColor: '#FECACA',
        iconColor: '#EF4444',
      };
    case 'warning':
      return {
        icon: 'alert',
        colors: ['#F59E0B', '#D97706'],
        bgColor: '#FFFBEB',
        borderColor: '#FCD34D',
        iconColor: '#F59E0B',
      };
    default:
      return {
        icon: 'information',
        colors: ['#3B82F6', '#2563EB'],
        bgColor: '#EFF6FF',
        borderColor: '#BFDBFE',
        iconColor: '#3B82F6',
      };
  }
};

export default function ThemedAlert({
  visible,
  title,
  message,
  buttons,
  type = 'info',
}: ThemedAlertProps) {
  const config = getTypeConfig(type);

  const handleButtonPress = (button: ThemedAlertButton) => {
    if (button.onPress) {
      button.onPress();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <BlurView intensity={90} style={styles.blurBackground}>
        <View style={styles.overlay}>
          <View style={[styles.alertContainer, { backgroundColor: config.bgColor, borderColor: config.borderColor }]}>
            <LinearGradient
              colors={[`${config.colors[0]}15`, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBg}
            />

            {/* Icon & Title */}
            <View style={styles.header}>
              <View style={[styles.iconBox, { backgroundColor: `${config.iconColor}20` }]}>
                <MaterialCommunityIcons
                  name={config.icon as any}
                  size={32}
                  color={config.iconColor}
                />
              </View>
              <Text style={styles.title}>{title}</Text>
            </View>

            {/* Message */}
            <Text style={styles.message}>{message}</Text>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              {buttons.map((button, index) => {
                const isDestructive = button.style === 'destructive';
                const isCancel = button.style === 'cancel';

                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.button,
                      isDestructive && styles.buttonDestructive,
                      isCancel && styles.buttonCancel,
                      buttons.length > 1 && index === 0 && { marginRight: 10 },
                    ]}
                    onPress={() => handleButtonPress(button)}
                  >
                    <Text
                      style={[
                        styles.buttonText,
                        isDestructive && styles.buttonTextDestructive,
                        isCancel && styles.buttonTextCancel,
                      ]}
                    >
                      {button.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  blurBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  alertContainer: {
    width: '100%',
    maxWidth: width - 40,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  gradientBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  buttonCancel: {
    backgroundColor: '#F1F5F9',
  },
  buttonDestructive: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  buttonTextCancel: {
    color: '#64748B',
  },
  buttonTextDestructive: {
    color: '#EF4444',
  },
});
