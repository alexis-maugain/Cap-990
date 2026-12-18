import React, { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNavigationContainerRef, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useFonts } from 'expo-font';
import { Gabarito_600SemiBold } from '@expo-google-fonts/gabarito/600SemiBold';
import { Gabarito_800ExtraBold } from '@expo-google-fonts/gabarito/800ExtraBold';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { useApp } from './src/store';
import { diagSession } from './src/engine/coach';
import { loadVoices } from './src/services/audio';
import { loadVerifiedItems, sync } from './src/services/cloud';
import { reschedule } from './src/services/notify';
import { C, F, Icon, IconName, useWide } from './src/ui/kit';
import { NiloArt } from './src/ui/Nilo';
import Home from './src/screens/Home';
import { Bases, Memory, Progress, Toeic } from './src/screens/Tabs';
import { Chill, Watch } from './src/screens/Chill';
import LessonScreen, { ReviewScreen } from './src/screens/Lesson';
import NiloScreen, { EvolutionGate } from './src/screens/NiloPage';
import Rewards from './src/screens/Rewards';
import SessionScreen from './src/screens/Session';
import CardsScreen from './src/screens/Cards';
import ExamScreen from './src/screens/Exam';
import { Report, Summary } from './src/screens/Results';
import { Calendar, Coach, Onboarding, Settings } from './src/screens/More';
import type { Routes } from './src/screens/nav';

const Stack = createNativeStackNavigator<Routes>(), Tab = createBottomTabNavigator(); const ref = createNavigationContainerRef<Routes>();
const TABS: [string, string, IconName, React.ComponentType][] = [['Accueil', 'Accueil', 'home', Home], ['Bases', 'Bases', 'book', Bases], ['Toeic', 'TOEIC', 'target', Toeic], ['Pause', 'Pause', 'tv', Chill], ['Progres', 'Progrès', 'chart', Progress]];
/** Barre en bas sur téléphone, barre latérale sur grand écran. */
const Tabs = () => {
  const ins = useSafeAreaInsets(), wide = useWide();
  return <Tab.Navigator screenOptions={{ headerShown: false, tabBarPosition: wide ? 'left' : 'bottom', tabBarVariant: 'uikit', tabBarActiveTintColor: wide ? C.navy : C.coralDeep, tabBarActiveBackgroundColor: wide ? '#F3E3D3' : undefined, tabBarInactiveTintColor: C.soft, tabBarAllowFontScaling: false, tabBarLabelPosition: wide ? 'beside-icon' : 'below-icon',
    tabBarLabelStyle: wide ? { fontFamily: F.m, fontSize: 16, lineHeight: 22 } : { fontFamily: F.m, fontSize: 12, lineHeight: 16 }, tabBarItemStyle: wide ? undefined : { paddingHorizontal: 0 },
    tabBarStyle: wide ? { backgroundColor: C.white, borderRightColor: C.sand, width: 210, minWidth: 210, paddingTop: 18 } : { backgroundColor: C.white, borderTopColor: C.sand, height: 64 + ins.bottom, paddingTop: 5, paddingBottom: 6 + ins.bottom } }}>{TABS.map(([n, title, icon, c]) => <Tab.Screen key={n} name={n} component={c} options={{ title, tabBarIcon: ({ color }) => <Icon n={icon} c={String(color)} s={25} /> }} />)}</Tab.Navigator>;
};

export default function App() {
  const [fonts, err] = useFonts({ Gabarito_600SemiBold, Gabarito_800ExtraBold, Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold }); const [ready, setReady] = useState(useApp.persist.hasHydrated()); const onboarded = useApp(s => s.onboarded);
  useEffect(() => { const un = useApp.persist.onFinishHydration(() => setReady(true)); const t = setTimeout(() => setReady(true), 2500); return () => { un(); clearTimeout(t); }; }, []);
  useEffect(() => { if (!ready) return; loadVoices(); loadVerifiedItems().catch(() => {}); sync().catch(() => {}); reschedule(useApp.getState()).catch(() => {}); const s = AppState.addEventListener('change', x => { if (x === 'background') sync().catch(() => {}); }); return () => s.remove(); }, [ready]);
  if (!ready || !(fonts || err)) return <View style={{ flex: 1, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}><NiloArt size={180} /></View>;
  return <SafeAreaProvider><StatusBar style="auto" />{!onboarded ? <Onboarding start={d => { if (d) setTimeout(() => ref.isReady() && ref.navigate('Session', { session: diagSession }), 400); }} /> :
    <NavigationContainer ref={ref} documentTitle={{ enabled: false }} theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.shell, primary: C.coral, text: C.navy } }}><Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_bottom' }}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ animation: 'fade' }} /><Stack.Screen name="Session" component={SessionScreen} options={{ gestureEnabled: false }} /><Stack.Screen name="Summary" component={Summary} options={{ gestureEnabled: false }} /><Stack.Screen name="Cards" component={CardsScreen} options={{ gestureEnabled: false }} /><Stack.Screen name="Exam" component={ExamScreen} options={{ gestureEnabled: false }} /><Stack.Screen name="Report" component={Report} /><Stack.Screen name="Nilo" component={NiloScreen} /><Stack.Screen name="Settings" component={Settings} /><Stack.Screen name="Coach" component={Coach} /><Stack.Screen name="Memory" component={Memory} /><Stack.Screen name="Rewards" component={Rewards} /><Stack.Screen name="Lesson" component={LessonScreen} options={{ gestureEnabled: false }} /><Stack.Screen name="Review" component={ReviewScreen} options={{ gestureEnabled: false }} /><Stack.Screen name="Watch" component={Watch} options={{ gestureEnabled: false }} /><Stack.Screen name="Calendar" component={Calendar} />
    </Stack.Navigator></NavigationContainer>}{onboarded && <EvolutionGate onHistory={() => { if (ref.isReady()) ref.navigate('Nilo'); }} />}</SafeAreaProvider>;
}
