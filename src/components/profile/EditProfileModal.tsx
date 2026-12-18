import * as ImagePicker from 'expo-image-picker';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { Button, Input, Text } from '@/components/ui';
import { styles } from '@/styles/editProfileModal.styles';
import { sheetStyles } from '@/styles/sheet.styles';
import { hitSlop } from '@/styles/sizing';
import type { UserProfile } from '@/types/user.types';
import ProfileAvatar from './ProfileAvatar';
import { useEditProfile } from './useEditProfile';

interface Props {
  visible: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSaved: () => void;
}

/** Popup d'édition du profil : changer la photo et la description en une seule fois. */
export default function EditProfileModal({ visible, profile, onClose, onSaved }: Props) {
  const { description, setDescription, pickedImage, setPickedImage, saving, dirty, save } =
    useEditProfile({
      profile,
      onSaved: () => {
        onSaved();
        onClose();
      },
    });

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Accès refusé', 'Autorise l’accès à la galerie pour changer ta photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      // Recadrage carré + compression : une photo brute dépasse souvent la limite de 5 Mo du back.
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setPickedImage({ uri: asset.uri, type: 'IMAGE', width: asset.width, height: asset.height });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={sheetStyles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={sheetStyles.backdrop} onPress={Keyboard.dismiss}>
          <Pressable style={sheetStyles.card} onPress={Keyboard.dismiss}>
            <View style={sheetStyles.handle} />
            <Text variant="title" style={sheetStyles.title}>
              Modifier le profil
            </Text>

            <Pressable
              style={styles.avatarPicker}
              onPress={pickImage}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Changer la photo"
            >
              <ProfileAvatar
                picture={pickedImage?.uri ?? profile.profilePicture}
                username={profile.username}
                highlighted
              />
              <Text variant="micro" color="accent">
                Changer la photo
              </Text>
            </Pressable>

            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Parle un peu de toi…"
              multiline
              maxLength={150}
              style={styles.description}
            />

            <View style={sheetStyles.actions}>
              <View style={sheetStyles.action}>
                <Button label="Annuler" variant="secondary" onPress={onClose} disabled={saving} />
              </View>
              <View style={sheetStyles.action}>
                <Button label="Enregistrer" onPress={save} disabled={!dirty} loading={saving} />
              </View>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
