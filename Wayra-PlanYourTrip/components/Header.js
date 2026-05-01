import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomText from './CustomText';
import { Ionicons } from '@expo/vector-icons';

export default function Header({ title, leftButton }) {
    return (
        <SafeAreaView edges={['top']} style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.side}>
                    {leftButton ? (
                        <TouchableOpacity onPress={leftButton.onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name={leftButton.icon} size={22} color="#1a1a2e" />
                        </TouchableOpacity>
                    ) : null}
                </View>

                <CustomText variant="header" style={styles.title}>
                    Wayra - {title}
                </CustomText>

                <View style={styles.side} />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: '#B6D0E2',
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#B6D0E2',
        paddingVertical: 14,
        paddingHorizontal: 12,
    },
    side: { width: 44, alignItems: 'center', justifyContent: 'center' },
    title: {
        flex: 1,
        textAlign: 'center',
        color: '#1a1a2e',
        letterSpacing: 0.5,
    },
});