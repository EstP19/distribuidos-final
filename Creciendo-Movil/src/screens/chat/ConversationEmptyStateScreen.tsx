import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, CardContent, Input, Text, View, useCreciendoTheme } from '../../ui';

export interface ConversationEmptyStateScreenProps {
  childName?: string;
  onSelectPrompt?: (prompt: string) => void;
  onSubmitFirstMessage?: (message: string) => void;
}

const DEFAULT_PROMPTS = [
  'Orientación sobre la alimentación',
  'Esquema de vacunación según edad',
  'Pautas para el sueño infantil',
  'Seguimiento del crecimiento',
];

const PROMPT_ICONS: (keyof typeof Feather.glyphMap)[] = [
  'coffee',
  'shield',
  'moon',
  'trending-up',
];

export const ConversationEmptyStateScreen: React.FC<ConversationEmptyStateScreenProps> = ({
  childName = 'el niño(a)',
  onSelectPrompt,
  onSubmitFirstMessage,
}) => {
  const theme = useCreciendoTheme();
  const [text, setText] = useState('');

  const handleSend = () => {
    if (!text.trim()) return;
    onSubmitFirstMessage?.(text.trim());
    setText('');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]} testID="conversation-empty-state-screen">
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card style={[styles.disclaimerCard, { backgroundColor: theme.surface, borderColor: theme.infoBackground }]}>
          <CardContent style={styles.disclaimerContent}>
            <View style={styles.disclaimerRow}>
              <Feather name="info" size={16} color={theme.info} style={styles.disclaimerIcon} />
              <Text variant="caption" style={[styles.disclaimerText, { color: theme.textSecondary }]}>
                Creciendo no emite diagnósticos médicos ni prescripciones. Las respuestas ofrecen guía y educación pediátrica basada en los datos de {childName}. Ante cualquier emergencia médica, acuda inmediatamente a un centro de salud.
              </Text>
            </View>
          </CardContent>
        </Card>

        <View style={styles.heroSection}>
          <View style={[styles.avatarBadge, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <Feather name="activity" size={32} color={theme.actionPrimary} />
          </View>
          <View style={styles.heroTextGroup}>
            <Text variant="titleLarge" style={[styles.heroTitle, { color: theme.textPrimary }]}>
              ¿En qué podemos orientarte hoy sobre {childName}?
            </Text>
            <Text variant="bodyMedium" colorRole="muted" style={styles.heroSubtitle}>
              Creciendo IA está listo para ayudarte con pautas de salud, nutrición y desarrollo.
            </Text>
          </View>
        </View>

        <View style={styles.promptsContainer}>
          <View style={styles.promptsHeader}>
            <Text variant="bodyLarge" style={[styles.promptsTitle, { color: theme.textPrimary }]}>
              Preguntas frecuentes sugeridas
            </Text>
            <Text variant="caption" colorRole="muted">
              Toca para escribir rápido
            </Text>
          </View>

          <View style={styles.promptsList}>
            {DEFAULT_PROMPTS.map((prompt, index) => (
              <Card key={prompt} style={[styles.promptCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
                <Pressable
                  onPress={() => onSelectPrompt?.(prompt)}
                  accessibilityRole="button"
                  accessibilityLabel={`Sugerencia: ${prompt}`}
                  style={({ pressed }) => [styles.promptPressable, pressed && { backgroundColor: theme.surfaceSubtle }]}
                >
                  <CardContent style={styles.promptContent}>
                    <View style={[styles.promptIconBox, { backgroundColor: theme.surfaceSubtle }]}>
                      <Feather name={PROMPT_ICONS[index % PROMPT_ICONS.length]} size={16} color={theme.actionPrimary} />
                    </View>
                    <Text variant="bodyMedium" style={[styles.promptText, { color: theme.textPrimary }]}>
                      {prompt}
                    </Text>
                    <Feather name="chevron-right" size={16} color={theme.textMuted} />
                  </CardContent>
                </Pressable>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.quickInputCard}>
          <Text variant="caption" colorRole="muted" style={styles.quickInputLabel}>
            O escribe tu propia consulta directamente:
          </Text>
          <View style={styles.inputRow}>
            <Input
              testID="first-message-input"
              value={text}
              onChangeText={setText}
              placeholder="Ej: ¿Qué alimentos dar a los 6 meses?"
              accessibilityLabel="Escribe una pregunta para el asistente"
              style={styles.input}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <Button
              testID="send-first-message-button"
              variant="default"
              size="default"
              onPress={handleSend}
              disabled={!text.trim()}
              accessibilityLabel="Enviar pregunta inicial"
              style={styles.sendButton}
            >
              Enviar
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 20,
  },
  disclaimerCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginVertical: 0,
  },
  disclaimerContent: {
    padding: 12,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  disclaimerIcon: {
    marginTop: 2,
  },
  disclaimerText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  heroSection: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
  },
  avatarBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextGroup: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  heroTitle: {
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 18,
  },
  heroSubtitle: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  promptsContainer: {
    gap: 10,
  },
  promptsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  promptsTitle: {
    fontWeight: '700',
    fontSize: 15,
  },
  promptsList: {
    gap: 8,
  },
  promptCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginVertical: 0,
    overflow: 'hidden',
  },
  promptPressable: {
    padding: 0,
  },
  promptContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  promptIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptText: {
    flex: 1,
    fontWeight: '500',
    fontSize: 14,
  },
  quickInputCard: {
    gap: 8,
    marginTop: 8,
  },
  quickInputLabel: {
    paddingHorizontal: 4,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderRadius: 14,
  },
  sendButton: {
    borderRadius: 14,
    minHeight: 46,
  },
});
