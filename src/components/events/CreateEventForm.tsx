import { FontAwesome } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette } from '@/styles/colors';
import { placeholderColor, styles } from '@/styles/createEventForm.styles';
import IconButton from './IconButton';
import MediaThumbnail from './MediaThumbnail';
import { useCreateEvent } from './useCreateEvent';

/** Ouvre le sélecteur Android : la date, puis l'heure (pas de mode « datetime » sur Android). */
function pickDateTimeAndroid(current: Date, onChange: (date: Date) => void) {
  DateTimePickerAndroid.open({
    value: current,
    mode: 'date',
    onChange: (_, pickedDate) => {
      if (!pickedDate) return;
      DateTimePickerAndroid.open({
        value: pickedDate,
        mode: 'time',
        is24Hour: true,
        onChange: (__, pickedTime) => {
          if (pickedTime) onChange(pickedTime);
        },
      });
    },
  });
}

/** Formulaire de création d'un événement : champs obligatoires puis optionnels. */
export default function CreateEventForm() {
  const form = useCreateEvent();
  const router = useRouter();
  const { latitude, longitude, address, date } = form;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Retour"
          >
            <FontAwesome name="chevron-left" size={18} color={palette.black} />
          </Pressable>
          <Text style={styles.headerTitle}>Créer un événement</Text>
        </View>
        {form.error && <Text style={styles.errorBanner}>{form.error}</Text>}
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.sectionTitle}>
            Nom <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            placeholder="Nom de l'événement"
            value={form.name}
            onChangeText={form.setName}
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />

          <Text style={styles.sectionTitle}>
            Date et heure <Text style={styles.required}>*</Text>
          </Text>
          {Platform.OS === 'ios' ? (
            <View style={styles.row}>
              <DateTimePicker
                value={date ?? new Date()}
                mode="datetime"
                onChange={(_, picked) => picked && form.setDate(picked)}
              />
              {!date && <Text style={styles.chipText}>Non renseignée</Text>}
            </View>
          ) : (
            <TouchableOpacity
              style={styles.input}
              onPress={() => pickDateTimeAndroid(date ?? new Date(), form.setDate)}
            >
              <Text style={styles.chipText}>
                {date ? date.toLocaleString('fr-FR') : "Choisir la date et l'heure"}
              </Text>
            </TouchableOpacity>
          )}

          <Text style={styles.sectionTitle}>
            Adresse <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            placeholder="Adresse (ex: Circuit Paul Ricard, Le Castellet)"
            value={address}
            onChangeText={form.setAddress}
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />
          <TouchableOpacity
            onPress={form.geocodeAddress}
            style={styles.button}
            disabled={form.isGeocoding}
          >
            {form.isGeocoding ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.buttonText}>Valider l'adresse</Text>
            )}
          </TouchableOpacity>

          {latitude !== null &&
            longitude !== null &&
            (Platform.OS === 'ios' ? (
              <AppleMaps.View
                style={styles.map}
                cameraPosition={{ coordinates: { latitude, longitude }, zoom: 14 }}
                markers={[{ id: '1', coordinates: { latitude, longitude }, title: address }]}
              />
            ) : (
              <GoogleMaps.View
                style={styles.map}
                cameraPosition={{ coordinates: { latitude, longitude }, zoom: 14 }}
                markers={[{ id: '1', coordinates: { latitude, longitude }, title: address }]}
              />
            ))}

          <Text style={styles.sectionTitle}>Optionnel</Text>

          <TextInput
            placeholder="Description"
            value={form.description}
            onChangeText={form.setDescription}
            multiline
            style={[styles.input, styles.inputMultiline]}
            placeholderTextColor={placeholderColor}
          />
          <TextInput
            placeholder="Site de l'organisateur (https://...)"
            value={form.website}
            onChangeText={form.setWebsite}
            autoCapitalize="none"
            keyboardType="url"
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />
          <TextInput
            placeholder="Billetterie (https://...)"
            value={form.urlTicket}
            onChangeText={form.setUrlTicket}
            autoCapitalize="none"
            keyboardType="url"
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />
          <TextInput
            placeholder="Sponsors (séparés par des virgules)"
            value={form.sponsors}
            onChangeText={form.setSponsors}
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />

          <Text style={styles.sectionTitle}>Logo</Text>
          <View style={styles.row}>
            {form.logo && (
              <MediaThumbnail uri={form.logo.uri} onRemove={() => form.setLogo(null)} />
            )}
            <IconButton
              icon="image"
              label={form.logo ? 'Changer le logo' : 'Choisir le logo'}
              onPress={form.pickLogo}
            />
          </View>

          <Text style={styles.sectionTitle}>Images</Text>
          <View style={styles.row}>
            {form.images.map((image, index) => (
              <MediaThumbnail
                key={image.uri}
                uri={image.uri}
                onRemove={() => form.removeImage(index)}
              />
            ))}
            <IconButton icon="plus" label="Ajouter des images" onPress={form.pickImages} />
          </View>

          <Text style={styles.sectionTitle}>Organisateurs</Text>
          {form.organizers.map((organizer, index) => (
            <View key={`${organizer.userId ?? 'libre'}-${organizer.name}`} style={styles.row}>
              <Text style={styles.listItem}>
                {organizer.name}
                {organizer.userId === null ? ' (nom libre)' : ''}
              </Text>
              <IconButton
                icon="x"
                label="Retirer"
                color={palette.error}
                onPress={() => form.removeOrganizer(index)}
              />
            </View>
          ))}
          <Text style={styles.hint}>
            Membre de l'app : il pourra modifier l'événement et gérer ses tags et ses produits.
          </Text>
          <View style={styles.inlineRow}>
            <TextInput
              placeholder="Pseudo ou nom du membre"
              value={form.organizerQuery}
              onChangeText={form.setOrganizerQuery}
              autoCapitalize="none"
              style={[styles.input, styles.inlineInput]}
              placeholderTextColor={placeholderColor}
            />
            <IconButton
              icon="search"
              label="Rechercher un membre"
              onPress={form.searchOrganizers}
              disabled={form.isSearching}
            />
          </View>
          {form.organizerResults.map((user) => (
            <TouchableOpacity key={user.id} onPress={() => form.addMemberOrganizer(user)}>
              <Text style={styles.listItem}>
                {user.name || user.username} (@{user.username})
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.hint}>Ou un nom libre : simplement affiché, sans compte.</Text>
          <View style={styles.inlineRow}>
            <TextInput
              placeholder="Nom de l'organisateur"
              value={form.freeOrganizerName}
              onChangeText={form.setFreeOrganizerName}
              style={[styles.input, styles.inlineInput]}
              placeholderTextColor={placeholderColor}
            />
            <IconButton
              icon="user-plus"
              label="Ajouter ce nom libre"
              onPress={form.addFreeOrganizer}
              highlighted={form.hasPendingOrganizer}
            />
          </View>

          <Text style={styles.sectionTitle}>Tags</Text>
          <View style={styles.row}>
            {form.availableTags.map((tag) => (
              <TouchableOpacity
                key={tag.id}
                style={[styles.chip, form.selectedTagIds.includes(tag.id) && styles.chipSelected]}
                onPress={() => form.toggleTag(tag.id)}
              >
                <Text style={styles.chipText}>{tag.name}</Text>
              </TouchableOpacity>
            ))}
            {form.newTags.map((tagName) => (
              <TouchableOpacity
                key={tagName}
                style={[styles.chip, styles.chipSelected]}
                onPress={() => form.removeNewTag(tagName)}
              >
                <Text style={styles.chipText}>{tagName} (nouveau)</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            placeholder="Nouveau tag"
            value={form.newTagName}
            onChangeText={form.setNewTagName}
            onSubmitEditing={form.addNewTag}
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />
          <IconButton
            icon="plus"
            label="Ajouter le tag"
            onPress={form.addNewTag}
            highlighted={form.hasPendingTag}
          />

          <Text style={styles.sectionTitle}>Produits liés</Text>
          {form.products.map((product, index) => (
            <View key={`${product.name}-${product.link}`} style={styles.row}>
              <Text style={styles.listItem}>
                {product.name} — {product.price} €
              </Text>
              <IconButton
                icon="x"
                label="Retirer"
                color={palette.error}
                onPress={() => form.removeProduct(index)}
              />
            </View>
          ))}
          <TextInput
            placeholder="Nom du produit"
            value={form.productDraft.name}
            onChangeText={(value) => form.updateProductDraft('name', value)}
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />
          <TextInput
            placeholder="Prix"
            value={form.productDraft.price}
            onChangeText={(value) => form.updateProductDraft('price', value)}
            keyboardType="decimal-pad"
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />
          <TextInput
            placeholder="Lien (https://...)"
            value={form.productDraft.link}
            onChangeText={(value) => form.updateProductDraft('link', value)}
            autoCapitalize="none"
            keyboardType="url"
            style={styles.input}
            placeholderTextColor={placeholderColor}
          />
          <IconButton
            icon="plus"
            label="Ajouter le produit"
            onPress={form.addProduct}
            highlighted={form.hasPendingProduct}
          />

          <TouchableOpacity
            onPress={form.submit}
            style={styles.buttonSubmit}
            disabled={form.isSubmitting}
          >
            {form.isSubmitting ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.buttonText}>Créer l'événement</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
