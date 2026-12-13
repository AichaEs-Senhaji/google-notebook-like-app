import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import 'react-native-reanimated';

export {
  ErrorBoundary,
} from 'expo-router';

export default function RootLayout() {
  const isDark = useColorScheme() === 'dark';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: isDark ? '#172520' : '#f3eee5',
        },
      }}
    />
  );
}
