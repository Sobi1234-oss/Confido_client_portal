import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  ActivityIndicator, 
  StyleSheet, 
  Dimensions,
  StyleProp,
  ViewStyle
} from 'react-native';
import { Colors, Typography } from '../../constants/Theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>; // Allows you to override margin/width from outside
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({ 
  title, 
  onPress, 
  isLoading = false, 
  disabled = false,
  style
}) => {
  return (
    <TouchableOpacity 
      style={[
        styles.button, 
        (disabled || isLoading) && styles.disabled,
        style
      ]} 
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.7}
    >
      {isLoading ? (
        <ActivityIndicator color={Colors.white} size="small" />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.darkBtn,
    paddingHorizontal: 16 * scale,
    paddingVertical: 12 * scale,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100 * scale,
  },
  text: {
    color: Colors.white,
    fontSize: 14 * scale,
    fontFamily: Typography.fontBold,
  },
  disabled: {
    opacity: 0.6,
  },
});

export default PrimaryButton;