import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomText from './CustomText';

export default function Header({ title }) {
    return (
        <SafeAreaView edges={['top']} style={styles.safeArea}>
            <View style={styles.container}>
                <CustomText variant="header" style={styles.title}>
                    Wayra - {title}
                </CustomText>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: '#B6D0E2',
    },
    container: {
        backgroundColor: '#B6D0E2',
        paddingVertical: 14,
        paddingHorizontal: 20,
        alignItems: 'center',
        
    },
    title: {
        color: '#1a1a2e',
        letterSpacing: 0.5,
    },
});