import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, View } from 'react-native';
import { Button, Input, Text } from '@/components/ui';
import { sheetStyles } from '@/styles/sheet.styles';

interface Props {
  visible: boolean;
  verifying: boolean;
  error: string | null;
  onSubmit: (password: string) => void;
  onCancel: () => void;
}

/** Popup : redemande le mot de passe avant une action sensible (suppression du compte). */
export default function ReverificationModal({
  visible,
  verifying,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const [password, setPassword] = useState('');
  const canSubmit = password.length > 0 && !verifying;

  const close = () => {
    setPassword('');
    onCancel();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView
        style={sheetStyles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={sheetStyles.backdrop}>
          <View style={sheetStyles.card}>
            <View style={sheetStyles.handle} />
            <Text variant="title" style={sheetStyles.title}>
              Confirme ton identité
            </Text>
            <Text color="textSecondary" style={sheetStyles.centered}>
              Saisis ton mot de passe pour supprimer ton compte.
            </Text>

            <Input
              label="Mot de passe"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoFocus
              editable={!verifying}
              onSubmitEditing={() => canSubmit && onSubmit(password)}
            />
            {error ? (
              <Text variant="caption" color="danger" style={sheetStyles.centered}>
                {error}
              </Text>
            ) : null}

            <View style={sheetStyles.actions}>
              <View style={sheetStyles.action}>
                <Button label="Annuler" variant="secondary" onPress={close} disabled={verifying} />
              </View>
              <View style={sheetStyles.action}>
                <Button
                  label="Confirmer"
                  onPress={() => onSubmit(password)}
                  disabled={password.length === 0}
                  loading={verifying}
                />
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
