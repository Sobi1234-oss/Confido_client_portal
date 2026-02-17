import React, { useEffect } from "react";
import { View, Text, Image, SafeAreaView, StatusBar, ActivityIndicator } from "react-native";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import Images from "../../constants/Images";
import { welcomeStyles as styles } from "./OnboardingStyle";
import { useTenantConfigQuery, useMobileAppConfigQuery } from '../../apis/queries';
import { ACTIVE_TENANT_ID } from '../../apis/tenantConfig';
import { setDynamicBaseUrl } from "../../apis/axiosInstance";
import useMobileAppConfigStore from '../../store/mobileAppConfigStore';
import OnboardingButton from '../../components/buttons/onboardingButton';

export default function Welcome() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    
    const persistedConfig = useMobileAppConfigStore((state) => state.config);
    const { data: serverConfig } = useMobileAppConfigQuery();
    const { data: tenantData, isLoading: isTenantLoading } = useTenantConfigQuery(ACTIVE_TENANT_ID);

    const activeConfig = serverConfig || persistedConfig;

    useEffect(() => {
        if (activeConfig?.Base_Url) {
            setDynamicBaseUrl(activeConfig.Base_Url);
        }
    }, [activeConfig]);

    const formatSiteTitle = (name: string) => {
        if (!name) return "CLIENT\nPORTAL";
        const words = name.trim().split(" ");
        const firstWord = words[0];
        const restOfTitle = words.slice(1).join(" ");
        return `${firstWord}\n${restOfTitle}`;
    };

    const dynamicTitle = formatSiteTitle(activeConfig?.site_name);
    const logoUrl = tenantData?.logo_url;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.topSection}>
                <View style={styles.imageWrapper}>
                    {/* CHANGED: Replaced LoaderBar with centered ActivityIndicator */}
                    {isTenantLoading && !logoUrl ? (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <ActivityIndicator size="small" color="#ff6200" /> 
                        </View>
                    ) : (
                        <Image
                            source={logoUrl ? { uri: logoUrl } : Images.welcome}
                            style={styles.image}
                            resizeMode="contain"
                        />
                    )}
                </View>
            </View>

            <View style={styles.bottomSection}>
                <SafeAreaView style={styles.content}>
                    <View style={styles.textWrapper}>
                        <Text style={styles.title}>
                            {dynamicTitle.toUpperCase()}
                        </Text>
                        <Text style={styles.subtitle}>
                            Securely manage your projects,{"\n"}
                            billing, and communications.
                        </Text>
                    </View>

                    <View style={styles.actionWrapper}>
                        <OnboardingButton
                            title="Get Started"
                            onPress={() => navigation.navigate('Onboarding')}
                        />
                        <Text style={styles.footerText}>Secure • Professional • Reliable</Text>
                    </View>
                </SafeAreaView>
            </View>
        </View>
    );
}