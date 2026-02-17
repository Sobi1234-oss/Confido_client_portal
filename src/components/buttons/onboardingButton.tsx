import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  Dimensions, 
  StyleProp, 
  ViewStyle, 
  ActivityIndicator 
} from 'react-native';
import { Colors, Typography } from '../../constants/Theme';

const { width } = Dimensions.get('window');

interface OnboardingButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  style?: StyleProp<ViewStyle>;
}

const OnboardingButton: React.FC<OnboardingButtonProps> = ({ 
  title, 
  onPress, 
  isLoading = false, 
  style 
}) => {
  return (
    <TouchableOpacity 
      style={[styles.button, style]} 
      onPress={onPress}
      activeOpacity={0.8}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator color={Colors.white} />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: { 
    backgroundColor: Colors.primary, 
    borderRadius: 15, 
    paddingHorizontal: 50, 
    paddingVertical: 14,   
    shadowColor: Colors.primaryShadow,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { 
    color: Colors.white, 
    fontSize: 18,
    fontFamily: Typography.fontBold,
  }
});

export default OnboardingButton;