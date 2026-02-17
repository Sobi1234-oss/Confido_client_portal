import React, { useEffect, useRef } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Animated, 
  Dimensions,
  StatusBar,
  Platform
} from 'react-native';
import { Feather } from '@expo/vector-icons';

const SCREEN_HEIGHT = Dimensions.get('screen').height;
const SCREEN_WIDTH = Dimensions.get('screen').width;

interface SuccessModalProps {
  show: boolean;
  onClose: () => void;
  type?: 'success' | 'error';
  message: string;
}

const SuccessModal = ({ show, onClose, type = 'success', message }: SuccessModalProps) => {
  const slideAnim = useRef(new Animated.Value(-200)).current;
  const isSuccess = type === 'success';

  useEffect(() => {
    if (show) {
      // Adjusted toValue to move the modal a bit lower from the top
      Animated.spring(slideAnim, {
        toValue: Platform.OS === 'ios' ? 80 : 70, 
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();

      const timer = setTimeout(() => {
        handleClose();
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      slideAnim.setValue(-200);
    }
  }, [show]);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: -200,
      duration: 250,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  return (
    <Modal 
      transparent 
      visible={show} 
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <Animated.View 
          style={[
            styles.card, 
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Feather name="x" size={18} color="#A0A0A0" />
          </TouchableOpacity>

          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Feather 
                name={isSuccess ? "check-circle" : "x-circle"} 
                size={35} 
                color={isSuccess ? "#28a745" : "#dc3545"} 
              />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.title}>
                {isSuccess ? 'Success' : 'Action Failed'}
              </Text>
              <Text style={styles.message}>{message}</Text>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  card: {
    width: SCREEN_WIDTH * 0.9,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    right: 10,
    top: 10,
    zIndex: 1,
    padding: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 20,
  },
  iconContainer: {
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 2,
  },
  message: {
    fontSize: 13,
    color: '#6c757d',
    lineHeight: 18,
  }
});

export default SuccessModal;