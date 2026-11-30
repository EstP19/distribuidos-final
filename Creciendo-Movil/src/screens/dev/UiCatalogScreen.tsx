import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Text, View } from '../../ui';

export function UiCatalogScreen() {
  const [inputText, setInputText] = useState('');

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text variant="titleLarge" style={styles.heading} accessibilityRole="header">
        Creciendo UI Catalog (Dev)
      </Text>

      {/* Typography Section */}
      <Card testID="section-typography">
        <CardHeader>
          <CardTitle>Typography</CardTitle>
          <CardDescription>Creciendo Typography Roles</CardDescription>
        </CardHeader>
        <CardContent>
          <Text variant="titleLarge">Title Large (28pt)</Text>
          <Text variant="titleMedium">Title Medium (20pt)</Text>
          <Text variant="bodyLarge">Body Large (16pt)</Text>
          <Text variant="bodyMedium">Body Medium (14pt)</Text>
          <Text variant="caption">Caption (12pt)</Text>
        </CardContent>
      </Card>

      {/* Buttons Section */}
      <Card testID="section-buttons">
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
          <CardDescription>Variants, Sizes & States</CardDescription>
        </CardHeader>
        <CardContent style={styles.buttonGrid}>
          <Button variant="default">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="outline">Outline Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="destructive">Destructive Button</Button>
          <Button loading>Loading Button</Button>
          <Button disabled>Disabled Button</Button>
        </CardContent>
      </Card>

      {/* Inputs Section */}
      <Card testID="section-inputs">
        <CardHeader>
          <CardTitle>Inputs</CardTitle>
          <CardDescription>Text Inputs & Validation</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            label="Guardian Name"
            placeholder="Ingrese su nombre"
            value={inputText}
            onChangeText={setInputText}
          />
          <Input
            label="Child Identification"
            placeholder="ID de Registro"
            error={inputText.length < 3 && inputText.length > 0 ? 'Mínimo 3 caracteres' : undefined}
          />
        </CardContent>
      </Card>

      {/* View Variants Section */}
      <Card testID="section-surfaces">
        <CardHeader>
          <CardTitle>Surface Views</CardTitle>
          <CardDescription>Semantic Surface Backgrounds</CardDescription>
        </CardHeader>
        <CardContent>
          <View variant="surfaceSubtle" style={styles.box}>
            <Text variant="bodyMedium">Surface Subtle Container</Text>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    padding: 16,
    paddingTop: 48,
  },
  heading: {
    marginBottom: 16,
  },
  buttonGrid: {
    gap: 8,
  },
  box: {
    padding: 12,
    borderRadius: 8,
  },
});
