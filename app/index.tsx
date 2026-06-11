import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function RootIndex() {
  const router = useRouter();
  const { profile } = useApp();

  useEffect(() => {
    if (!profile.onboarding_completed) {
      router.replace('/onboarding');
    } else {
      router.replace('/(tabs)');
    }
  }, [profile.onboarding_completed]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
