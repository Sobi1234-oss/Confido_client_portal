import { StyleSheet, Dimensions, Platform } from 'react-native';
import { Colors, Typography } from '../../constants/Theme';

const { width, height } = Dimensions.get('window');
const isSmallDevice = height < 700;

export const welcomeStyles = StyleSheet.create({
    // --- WELCOME SCREEN ORIGINAL STYLES ---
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
        fontFamily: Typography.fontBold,textAlign: 'center',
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

    // --- ONBOARDING SCREEN ORIGINAL STYLES (HALF-COLOR BG) ---
    bgContainer: { ...StyleSheet.absoluteFillObject, zIndex: -1 },
    bgWhite: { flex: 1, backgroundColor: Colors.white }, 
    bgOrange: { flex: 1, backgroundColor: Colors.primaryLight }, 
    slide: { width, height },
    safeArea: { flex: 1 },
    textContainer: {
        flex: 0.9, 
        justifyContent: 'flex-end', 
        alignItems: 'center',
        paddingHorizontal: 30,
        paddingBottom: 25, 
        marginTop: Platform.OS === 'ios' ? 20 : 40,
    },
    titleOnboarding: { 
        fontSize: isSmallDevice ? 28 : 32, 
        color: Colors.textDark, 
        textAlign: 'center',
        marginBottom: 10,
        fontFamily: Typography.fontBold,
    },
    quote: { 
        fontSize: isSmallDevice ? 15 : 17, 
        color: Colors.textDark, 
        textAlign: 'center',
        lineHeight: 24,
        fontFamily: Typography.fontMedium,
    },
    imageWrapperOnboarding: {
        flex: 2.0, 
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageCard: {
        width: width * 0.82,
        height: '130%', 
        backgroundColor: Colors.cardBg, 
        borderRadius: 30,
        padding: 15,
        shadowColor: Colors.textDark,
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 10 },
        shadowRadius: 20,
        elevation: 10,
        marginTop: 80,
    },
    imageOnboarding: { width: '100%', height: '100%' },
    footerSpacer: { flex: 1.8 },
    fixedFooter: {
        position: 'absolute',
        bottom: isSmallDevice ? 70 : 100, 
        width: '100%',
        alignItems: 'center',
        zIndex: 10,
    },
    indicatorContainer: { 
        flexDirection: 'row', 
        marginBottom: 25 
    },
    dot: { 
        width: 8, 
        height: 8, 
        borderRadius: 4, 
        backgroundColor: 'rgba(211, 84, 0, 0.2)', 
        marginHorizontal: 5 
    },
    activeDot: { 
        backgroundColor: Colors.primary, 
        width: 24 
    },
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
    },
    buttonText: { 
        color: Colors.white, 
        fontSize: 18,
        fontFamily: Typography.fontBold,
    }
});