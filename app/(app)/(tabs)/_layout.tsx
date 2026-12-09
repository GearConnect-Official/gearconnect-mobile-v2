import { Tabs } from 'expo-router';
import { TabBar } from '@/components/ui';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="home" options={{ title: 'Feed' }} />
      <Tabs.Screen name="events" options={{ title: 'Carte' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
