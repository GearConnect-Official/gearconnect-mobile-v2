import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPreview } from '@/components/map';
import { Button, Input, ScreenHeader, Text } from '@/components/ui';
import { ENV } from '@/config/env';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/createEventForm.styles';
import IconButton from './IconButton';
import MediaThumbnail from './MediaThumbnail';
import { useCreateEvent } from './useCreateEvent';

/** Ouvre le sélecteur Android : la date, puis l'heure (pas de mode « datetime » sur Android). */
function pickDateTimeAndroid(current: Date, onChange: (date: Date) => void, minimumDate?: Date) {
  DateTimePickerAndroid.open({
    value: current,
    mode: 'date',
    minimumDate,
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
  const { latitude, longitude, address, date, endDate } = form;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Nouvel événement" onBack={router.back} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {form.error && (
          <View style={styles.errorBanner}>
            <Text variant="caption" color="danger">
              {form.error}
            </Text>
          </View>
        )}
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Input
            label="Nom"
            required
            placeholder="Trackday du dimanche"
            value={form.name}
            onChangeText={form.setName}
          />

          <View style={styles.field}>
            <Text variant="label" color="textSecondary">
              Date et heure
              <Text color="accent"> *</Text>
            </Text>
            {Platform.OS === 'ios' ? (
              <View style={styles.dateRow}>
                <DateTimePicker
                  value={date ?? new Date()}
                  mode="datetime"
                  themeVariant="dark"
                  accentColor={colors.accent}
                  onChange={(_, picked) => picked && form.setDate(picked)}
                />
                {!date && (
                  <Text variant="caption" color="textMuted">
                    Non renseignée
                  </Text>
                )}
              </View>
            ) : (
              <Pressable
                style={styles.fakeInput}
                onPress={() => pickDateTimeAndroid(date ?? new Date(), form.setDate)}
                accessibilityRole="button"
              >
                {date ? (
                  <Text style={styles.mono}>{date.toLocaleString('fr-FR')}</Text>
                ) : (
                  <Text color="textMuted">Choisir la date et l'heure</Text>
                )}
              </Pressable>
            )}
          </View>

          {date && endDate && (
            <View style={styles.field}>
              <Text variant="label" color="textSecondary">
                Fin
              </Text>
              {Platform.OS === 'ios' ? (
                <View style={styles.dateRow}>
                  <DateTimePicker
                    value={endDate}
                    mode="datetime"
                    minimumDate={date}
                    themeVariant="dark"
                    accentColor={colors.accent}
                    onChange={(_, picked) => picked && form.setEndDate(picked)}
                  />
                </View>
              ) : (
                <Pressable
                  style={styles.fakeInput}
                  onPress={() => pickDateTimeAndroid(endDate, form.setEndDate, date)}
                  accessibilityRole="button"
                >
                  <Text style={styles.mono}>{endDate.toLocaleString('fr-FR')}</Text>
                </Pressable>
              )}
            </View>
          )}

          <Input
            label="Adresse"
            required
            placeholder="Circuit Paul Ricard, Le Castellet"
            value={address}
            onChangeText={form.setAddress}
          />
          <Button
            label="Valider l'adresse"
            variant="secondary"
            onPress={form.geocodeAddress}
            loading={form.isGeocoding}
          />

          {latitude !== null &&
            longitude !== null &&
            (ENV.hasNativeMap ? (
              <MapPreview
                latitude={latitude}
                longitude={longitude}
                title={address}
                style={styles.map}
              />
            ) : (
              <Text variant="caption" color="success">
                Adresse validée.
              </Text>
            ))}

          <SectionTitle title="Optionnel" />
          <Input
            label="Description"
            value={form.description}
            onChangeText={form.setDescription}
            multiline
            style={styles.multiline}
          />
          <Input
            label="Site de l'organisateur"
            placeholder="https://..."
            value={form.website}
            onChangeText={form.setWebsite}
            autoCapitalize="none"
            keyboardType="url"
          />
          <Input
            label="Billetterie"
            placeholder="https://..."
            value={form.urlTicket}
            onChangeText={form.setUrlTicket}
            autoCapitalize="none"
            keyboardType="url"
          />
          <Input
            label="Sponsors"
            placeholder="Séparés par des virgules"
            value={form.sponsors}
            onChangeText={form.setSponsors}
          />

          <SectionTitle title="Logo" />
          <View style={styles.mediaRow}>
            {form.logo && (
              <MediaThumbnail uri={form.logo.uri} onRemove={() => form.setLogo(null)} />
            )}
            <IconButton
              icon="image"
              label={form.logo ? 'Changer le logo' : 'Choisir le logo'}
              onPress={form.pickLogo}
            />
          </View>

          <SectionTitle title="Images" />
          <View style={styles.mediaRow}>
            {form.images.map((image, index) => (
              <MediaThumbnail
                key={image.uri}
                uri={image.uri}
                onRemove={() => form.removeImage(index)}
              />
            ))}
            <IconButton icon="plus" label="Ajouter des images" onPress={form.pickImages} />
          </View>

          <SectionTitle title="Organisateurs" />
          {form.organizers.map((organizer, index) => (
            <ListRow
              key={`${organizer.userId ?? 'libre'}-${organizer.name}`}
              label={organizer.userId === null ? `${organizer.name} (nom libre)` : organizer.name}
              onRemove={() => form.removeOrganizer(index)}
            />
          ))}
          <View style={styles.inlineRow}>
            <View style={styles.inlineInput}>
              <Input
                label="Membre de l'app"
                placeholder="Pseudo ou nom"
                value={form.organizerQuery}
                onChangeText={form.setOrganizerQuery}
                autoCapitalize="none"
              />
            </View>
            <IconButton
              icon="search"
              label="Rechercher un membre"
              onPress={form.searchOrganizers}
              disabled={form.isSearching}
            />
          </View>
          <Text variant="caption" color="textMuted">
            Il pourra modifier l'événement et gérer ses tags et ses produits.
          </Text>
          {form.organizerResults.length > 0 && (
            <View>
              {form.organizerResults.map((user) => (
                <Pressable
                  key={user.id}
                  style={styles.result}
                  onPress={() => form.addMemberOrganizer(user)}
                  accessibilityRole="button"
                >
                  <Text>
                    {user.name || user.username} <Text color="textSecondary">@{user.username}</Text>
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
          <View style={styles.inlineRow}>
            <View style={styles.inlineInput}>
              <Input
                label="Ou un nom libre"
                placeholder="Nom de l'organisateur"
                value={form.freeOrganizerName}
                onChangeText={form.setFreeOrganizerName}
              />
            </View>
            <IconButton
              icon="user-plus"
              label="Ajouter ce nom libre"
              onPress={form.addFreeOrganizer}
              highlighted={form.hasPendingOrganizer}
            />
          </View>
          <Text variant="caption" color="textMuted">
            Simplement affiché, sans compte.
          </Text>

          <SectionTitle title="Tags" />
          {(form.availableTags.length > 0 || form.newTags.length > 0) && (
            <View style={styles.chips}>
              {form.availableTags.map((tag) => {
                const selected = form.selectedTagIds.includes(tag.id);
                return (
                  <Pressable
                    key={tag.id}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => form.toggleTag(tag.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text variant="caption" color={selected ? 'textPrimary' : 'textSecondary'}>
                      {tag.name}
                    </Text>
                  </Pressable>
                );
              })}
              {form.newTags.map((tagName) => (
                <Pressable
                  key={tagName}
                  style={[styles.chip, styles.chipSelected]}
                  onPress={() => form.removeNewTag(tagName)}
                  accessibilityRole="button"
                  accessibilityLabel={`Retirer le tag ${tagName}`}
                >
                  <Text variant="caption">{tagName} (nouveau)</Text>
                </Pressable>
              ))}
            </View>
          )}
          <View style={styles.inlineRow}>
            <View style={styles.inlineInput}>
              <Input
                label="Nouveau tag"
                value={form.newTagName}
                onChangeText={form.setNewTagName}
                onSubmitEditing={form.addNewTag}
              />
            </View>
            <IconButton
              icon="plus"
              label="Ajouter le tag"
              onPress={form.addNewTag}
              highlighted={form.hasPendingTag}
            />
          </View>

          <SectionTitle title="Produits liés" />
          {form.products.map((product, index) => (
            <ListRow
              key={`${product.name}-${product.link}`}
              label={product.name}
              detail={`${product.price} €`}
              onRemove={() => form.removeProduct(index)}
            />
          ))}
          <Input
            label="Nom du produit"
            value={form.productDraft.name}
            onChangeText={(value) => form.updateProductDraft('name', value)}
          />
          <Input
            label="Prix"
            value={form.productDraft.price}
            onChangeText={(value) => form.updateProductDraft('price', value)}
            keyboardType="decimal-pad"
          />
          <View style={styles.inlineRow}>
            <View style={styles.inlineInput}>
              <Input
                label="Lien"
                placeholder="https://..."
                value={form.productDraft.link}
                onChangeText={(value) => form.updateProductDraft('link', value)}
                autoCapitalize="none"
                keyboardType="url"
              />
            </View>
            <IconButton
              icon="plus"
              label="Ajouter le produit"
              onPress={form.addProduct}
              highlighted={form.hasPendingProduct}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button label="Créer l'événement" onPress={form.submit} loading={form.isSubmitting} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Titre de section du formulaire, séparé du bloc précédent par un filet. */
function SectionTitle({ title }: { title: string }) {
  return (
    <Text variant="label" color="textMuted" style={styles.section}>
      {title}
    </Text>
  );
}

interface ListRowProps {
  label: string;
  /** Info secondaire en police mono (ex. prix). */
  detail?: string;
  onRemove: () => void;
}

/** Élément ajouté (organisateur, produit) avec son bouton pour le retirer. */
function ListRow({ label, detail, onRemove }: ListRowProps) {
  return (
    <View style={styles.listRow}>
      <Text style={styles.listText} numberOfLines={1}>
        {label}
      </Text>
      {detail ? <Text variant="mono">{detail}</Text> : null}
      <IconButton icon="x" label="Retirer" color={colors.danger} onPress={onRemove} />
    </View>
  );
}
