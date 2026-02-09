import React from "react";
import {
    StyleSheet,
    View,
    Text,
    Image,
    TouchableOpacity,
    Dimensions,
    SafeAreaView,
    Platform,
    StatusBar
} from "react-native";

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation'; 
const { width, height } = Dimensions.get("window");
import Images from "../../constants/Images";
import { Colors, Typography } from '../../constants/Theme';
export default function Welcome() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const handlePress = () => {
        navigation.navigate('Onboarding'); 
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.topSection}>
                <View style={styles.imageWrapper}>
                    <Image
                        source={Images.welcome} 
                        style={styles.image}
                        resizeMode="contain"
                    />
                </View>
            </View>

            <View style={styles.bottomSection}>
                <SafeAreaView style={styles.content}>
                    <View style={styles.textWrapper}>
                        <Text style={styles.title}>CLIENT PORTAL</Text>
                        <Text style={styles.subtitle}>
                            Securely manage your projects,{"\n"}
                            billing, and communications.
                        </Text>
                    </View>

                    <View style={styles.actionWrapper}>
                        <TouchableOpacity
                          style={styles.getStartedBtn}
                          onPress={handlePress}
                          activeOpacity={0.8}
                        >
                            <Text style={styles.btnText}>Get Started</Text>
                        </TouchableOpacity>

                        <Text style={styles.footerText}>
                            Secure • Professional • Reliable
                        </Text>
                    </View>
                </SafeAreaView>
            </View>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    topSection: {
        flex: 1.5,
        justifyContent: "center",
        alignItems: "center",
    },
    imageWrapper: {
        width: width,
        height: height * 0.4,
        justifyContent: "center",
        alignItems: "center",
    },
    image: {
        width: "75%",
        height: "100%",
    },
    bottomSection: {
        flex: 1.1, 
        backgroundColor: Colors.primaryLight,
        borderTopLeftRadius: 50,
        borderTopRightRadius: 50,
        paddingHorizontal: 30,
        marginTop: -30, 
        paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    },
    content: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    textWrapper: {
        alignItems: "center",
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        color: Colors.textDark,
        letterSpacing: 2,
        textTransform: "uppercase",
        fontFamily: Typography.fontBold,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.textMedium,
        textAlign: "center",
        marginTop: 10,
        lineHeight: 24,
        fontFamily: Typography.regular,
    },
    actionWrapper: {
        width: "100%",
        alignItems: "center",
    },
    getStartedBtn: {
        backgroundColor: Colors.primary,
        width: width * 0.5,
        paddingVertical: 13,
        borderRadius: 12,
        alignItems: "center",
        shadowColor: Colors.primaryShadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 5,
    },
    btnText: {
        color: Colors.white,
        fontSize: 18,
        fontFamily: Typography.fontBold,
    },
    footerText: {
        color: Colors.textDark,
        fontSize: 11,
        marginTop: 25,
        letterSpacing: 1.5,
        textTransform: "uppercase",
        opacity: 0.6,
        fontFamily: Typography.fontMedium,
    },
});