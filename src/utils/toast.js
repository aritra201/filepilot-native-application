import Toast from 'react-native-toast-message';

export const toast = {
  success: (message) => Toast.show({ type: 'success', text1: message }),
  error: (message) => Toast.show({ type: 'error', text1: message }),
};
