import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomText from './CustomText';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../Context/ThemeContext';
import { useLanguage } from '../Context/LanguageContext';

// Top navigation bar with a centered title and an optional left icon button (e.g. back arrow).
export default function Header({ title, leftButton }) {
    const { colors, isDark } = useTheme();
    const { t } = useLanguage();
    return (
        <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.header }]}>
            <View style={[styles.container, { backgroundColor: colors.header }]}>
                <View style={styles.side}>
                    {/* Left button (e.g. back arrow) if provided */}
                    {leftButton ? (
                        <TouchableOpacity onPress={leftButton.onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name={leftButton.icon} size={22} color={isDark ? "#FFFFFF" : colors.textPrimary} />
                        </TouchableOpacity>
                    ) : null}
                </View>

                <CustomText variant="header" style={[styles.title, { color: colors.textPrimary }]}>
                    Wayra - {t(title)}
                </CustomText>

                <View style={styles.side} />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {},
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        paddingHorizontal: 12,
    },
    side: { width: 44, alignItems: 'center', justifyContent: 'center' },
    title: {
        flex: 1,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
});