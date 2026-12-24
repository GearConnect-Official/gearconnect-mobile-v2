import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MediaCarousel } from '@/components/feed';
import { Button, DateBlock, ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
import { iconSize } from '@/styles/sizing';
import { formatEventTime } from '@/utils/dateUtils';
import {
  formatPrice,
  getEventCarouselItems,
  getEventLink,
  splitSponsors,
} from '@/utils/eventUtils';
import EventChips from './EventChips';
import EventCreatorRow from './EventCreatorRow';
import EventLocationMap from './EventLocationMap';
import EventOrganizers from './EventOrganizers';
import EventReviews from './EventReviews';
import EventSection from './EventSection';
import { useEventDetail } from './useEventDetail';

/** Détail complet d'un événement : médias, infos, créateur, organisateurs, tags, produits et inscription. */
export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    event,
    tags,
    products,
    reviews,
    isLoading,
    error,
    join,
    isJoining,
    confirmLeave,
    isLeaving,
    isAlreadyJoined,
  } = useEventDetail(id);

  const media = event ? getEventCarouselItems(event) : [];
  const sponsors = splitSponsors(event?.sponsors);
  const organizers = event?.organizers ?? [];
  const link = event ? getEventLink(event) : null;

  function openProfile(userId: number) {
    router.push(`/userProfile?id=${userId}`);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Événement" onBack={router.back} />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : error || !event ? (
        <View style={styles.center}>
          <Text color="textSecondary">{error ?? 'Événement indisponible.'}</Text>
        </View>
      ) : (
        <>
          <ScrollView>
            {media.length > 0 && <MediaCarousel items={media} />}

            <View style={styles.content}>
              <View style={styles.hero}>
                <DateBlock date={event.date} />
                <View style={styles.heroText}>
                  <Text variant="title">{event.name}</Text>
                  {event.finished && (
                    <Text variant="label" color="warning">
                      Événement terminé
                    </Text>
                  )}
                  <View style={styles.meta}>
                    <Feather name="map-pin" size={iconSize.sm} color={colors.textSecondary} />
                    <Text color="textSecondary" style={styles.metaText}>
                      {event.location}
                    </Text>
                  </View>
                  <View style={styles.meta}>
                    <Feather name="clock" size={iconSize.sm} color={colors.textSecondary} />
                    <Text variant="mono" color="textSecondary">
                      {formatEventTime(event.date)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.stats}>
                <View style={styles.stat}>
                  <Text variant="statSmall">{event.participantsCount}</Text>
                  <Text variant="micro" color="textSecondary">
                    {event.participantsCount > 1 ? 'Participants' : 'Participant'}
                  </Text>
                </View>
              </View>

              {event.latitude !== null && event.longitude !== null && (
                <EventSection title="Lieu">
                  <EventLocationMap
                    latitude={event.latitude}
                    longitude={event.longitude}
                    title={event.location}
                  />
                </EventSection>
              )}

              {event.description ? (
                <EventSection title="Description">
                  <Text>{event.description}</Text>
                </EventSection>
              ) : null}

              {event.creator && (
                <EventSection title="Créateur">
                  <EventCreatorRow creator={event.creator} onPress={openProfile} />
                </EventSection>
              )}

              {organizers.length > 0 && (
                <EventSection title="Organisateurs">
                  <EventOrganizers organizers={organizers} onOpenProfile={openProfile} />
                </EventSection>
              )}

              {sponsors.length > 0 && (
                <EventSection title="Sponsors">
                  <EventChips items={sponsors} />
                </EventSection>
              )}

              {tags.length > 0 && (
                <EventSection title="Tags">
                  <EventChips items={tags.map((eventTag) => eventTag.tag.name)} />
                </EventSection>
              )}

              {products.length > 0 && (
                <EventSection title="Produits liés">
                  {products.map((product) => (
                    <Pressable
                      key={product.id}
                      style={styles.row}
                      onPress={() => WebBrowser.openBrowserAsync(product.link)}
                      accessibilityRole="link"
                      accessibilityLabel={`Ouvrir ${product.name}`}
                    >
                      <Text style={styles.rowText} numberOfLines={1}>
                        {product.name}
                      </Text>
                      <Text variant="mono">{formatPrice(product.price)}</Text>
                      <Feather
                        name="external-link"
                        size={iconSize.sm}
                        color={colors.textSecondary}
                      />
                    </Pressable>
                  ))}
                </EventSection>
              )}

              <EventSection title="Avis">
                <EventReviews reviews={reviews} />
              </EventSection>

              {link && (
                <Button
                  label={link.label}
                  variant="secondary"
                  onPress={() => WebBrowser.openBrowserAsync(link.url)}
                />
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              label={isAlreadyJoined ? 'Quitter' : 'Rejoindre'}
              variant={isAlreadyJoined ? 'secondary' : 'primary'}
              onPress={isAlreadyJoined ? confirmLeave : join}
              loading={isJoining || isLeaving}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
