import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { renderRouter, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { useRouter } from 'expo-router';
import TabsLayout from '../../src/app/(app)/(tabs)/_layout';

function Home() {
  const router = useRouter();
  return (
    <View>
      <Pressable testID="open-chat" onPress={() => router.push('/(app)/(tabs)/chat')}><Text>Abrir chat</Text></Pressable>
      <Pressable testID="open-growth" onPress={() => router.push('/(app)/(tabs)/growth')}><Text>Abrir crecimiento</Text></Pressable>
    </View>
  );
}

const routes = {
  '(app)/(tabs)/_layout': TabsLayout,
  '(app)/(tabs)/index': Home,
  '(app)/(tabs)/chat': () => <Text testID="chat-destination">Chat abierto</Text>,
  '(app)/(tabs)/growth': () => <Text testID="growth-destination">Crecimiento abierto</Text>,
  '(app)/(tabs)/vaccines': () => <Text>Vacunas</Text>,
  '(app)/(tabs)/checkups': () => <Text>Controles</Text>,
  '(app)/(tabs)/medications': () => <Text>Medicamentos</Text>,
  '(app)/(tabs)/profile': () => <Text>Perfil</Text>,
  '(app)/(tabs)/settings': () => <Text>Ajustes</Text>,
};

test('keeps the chat destination open when reached from the home button', async () => {
  const result = await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(screen.getByTestId('open-chat'));
  await waitFor(() => expect(result.getPathname()).toBe('/chat'));
  expect(screen.getByTestId('chat-destination')).toBeTruthy();
  expect(screen.queryByRole('tab', { name: /chat/i })).toBeNull();
});

test('opens the growth destination from home', async () => {
  const result = await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(screen.getByTestId('open-growth'));
  await waitFor(() => expect(result.getPathname()).toBe('/growth'));
  expect(screen.getByTestId('growth-destination')).toBeTruthy();
});
