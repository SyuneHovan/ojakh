/** @format */

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AdminKeyPrompt from './src/components/AdminKeyPrompt';
import WavyTabBar from './src/components/WavyTabBar';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import PantryScreen from './src/screens/PantryScreen';
import RecipeFormScreen from './src/screens/RecipeFormScreen';
import RecipeListScreen from './src/screens/RecipeListScreen';
import RecipeViewScreen from './src/screens/RecipeViewScreen';
import { loadWebFonts } from './src/theme/fonts';

// Web addresses for each screen. Without this, moving between screens on the web
// never adds a browser-history entry, so the browser's Back button leaves the site.
const linking = {
	prefixes: [],
	config: {
		screens: {
			Recipes: {
				initialRouteName: 'Recipes',
				screens: {
					Recipes: {
						path: '',
						parse: { searchResults: (value) => (value ? value.split(',') : undefined) },
						stringify: { searchResults: (value) => (Array.isArray(value) ? value.join(',') : String(value ?? '')) },
					},
					RecipeView: { path: 'recipe/:recipeId', parse: { recipeId: Number } },
					RecipeForm: { path: 'edit/:recipeId?', parse: { recipeId: Number } },
				},
			},
			'My Pantry': 'pantry',
		},
	},
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const RecipeStack = () => {
	const { colors, fonts } = useTheme();
	const formOptions = {
		headerShown: true,
		headerTintColor: colors.text,
		headerStyle: { backgroundColor: colors.background },
		headerShadowVisible: false,
		headerTitleStyle: { fontFamily: fonts.display, fontSize: 22, fontWeight: '600' },
		headerBackTitle: 'Վերադառնալ',
	};
	return (
		<Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
			<Stack.Screen name='Recipes' component={RecipeListScreen} options={{ title: 'Օջախ' }} />
			<Stack.Screen name='RecipeView' component={RecipeViewScreen} options={{ title: 'Բաղադրատոմս' }} />
			<Stack.Screen name='RecipeForm' component={RecipeFormScreen} options={formOptions} />
		</Stack.Navigator>
	);
};

const MainTabNavigator = () => (
	<Tab.Navigator tabBar={(props) => <WavyTabBar {...props} />} screenOptions={{ headerShown: false }}>
		<Tab.Screen name='Recipes' component={RecipeStack} options={{ title: 'Բաղադրատոմսեր' }} />
		<Tab.Screen name='My Pantry' component={PantryScreen} options={{ title: 'Մառան' }} />
	</Tab.Navigator>
);

const AppContent = () => {
	const { colors, scheme } = useTheme();

	useEffect(() => {
		if (Platform.OS !== 'web' || typeof document === 'undefined') return;
		document.documentElement.lang = 'hy';
		document.body.style.backgroundColor = colors.background;
		document.title = 'Օջախ — տան համերը';
	}, [colors.background]);

	const navTheme = useMemo(
		() => ({
			...DefaultTheme,
			dark: scheme === 'dark',
			colors: {
				...DefaultTheme.colors,
				primary: colors.primary,
				background: colors.background,
				card: colors.background,
				text: colors.text,
				border: 'transparent',
				notification: colors.primary,
			},
		}),
		[colors, scheme]
	);

	return (
		<NavigationContainer
			theme={navTheme}
			linking={Platform.OS === 'web' ? linking : undefined}
			documentTitle={{ formatter: () => 'Օջախ — տան համերը' }}>
			<MainTabNavigator />
			<AdminKeyPrompt />
		</NavigationContainer>
	);
};

loadWebFonts();

export default function App() {
	return (
		<SafeAreaProvider>
			<ThemeProvider>
				<AppContent />
			</ThemeProvider>
		</SafeAreaProvider>
	);
}
