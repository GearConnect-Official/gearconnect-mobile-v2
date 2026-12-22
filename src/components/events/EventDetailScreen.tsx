import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MediaCarousel } from '@/components/feed';
import { DateBlock } from '@/components/ui';
import { palette } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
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
import EventSection from './EventSection';
import { useEventDetail } from './useEventDetail';

/** Détail complet d'un événement : médias, infos, créateur, organisateurs, tags, produits et inscription. */
export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { event, tags, products, isLoading, error, join, isJoining, isAlreadyJoined } =
    useEventDetail(id);

  function openProfile(userId: number) {
    router.push(`/userProfile?id=${userId}`);
  }

  function renderBody() {
    if (isLoading) return <ActivityIndicator style={styles.loader} />;
    if (error || !event) {
      return <Text style={styles.message}>{error ?? 'Événement indisponible.'}</Text>;
    }

    const media = getEventCarouselItems(event);
    const sponsors = splitSponsors(event.sponsors);
    const organizers = event.organizers ?? [];
    const link = getEventLink(event);
    const creator = event.creator;

    return (
      <>
        {media.length > 0 && <MediaCarousel items={media} />}

        <View style={styles.content}>
          <Text style={styles.title}>{event.name}</Text>
          {event.finished && <Text style={styles.finished}>Événement terminé</Text>}

          <View style={styles.dateRow}>
            <DateBlock date={event.date} />
            <Text style={styles.body}>{formatEventTime(event.date)}</Text>
          </View>

          <EventSection title="Lieu">
            <Text style={styles.body}>{event.location}</Text>
            {event.latitude !== null && event.longitude !== null && (
              <EventLocationMap
                latitude={event.latitude}
                longitude={event.longitude}
                title={event.location}
              />
            )}
          </EventSection>

          {event.description ? (
            <EventSection title="Description">
              <Text style={styles.body}>{event.description}</Text>
            </EventSection>
          ) : null}

          {creator && (
            <EventSection title="Créateur">
              <EventCreatorRow creator={creator} onPress={openProfile} />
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
                  style={styles.productRow}
                  onPress={() => WebBrowser.openBrowserAsync(product.link)}
                  accessibilityRole="link"
                  accessibilityLabel={`Ouvrir ${product.name}`}
                >
                  <Text style={[styles.body, styles.linkText]}>{product.name}</Text>
                  <Text style={styles.body}>{formatPrice(product.price)}</Text>
                </Pressable>
              ))}
            </EventSection>
          )}

          {link && (
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => WebBrowser.openBrowserAsync(link.url)}
            >
              <Text style={styles.linkBtnText}>{link.label}</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.participants}>{event.participantsCount} participant(s)</Text>
          <TouchableOpacity
            style={[styles.joinBtn, (isJoining || isAlreadyJoined) && styles.joinBtnDisabled]}
            onPress={join}
            disabled={isJoining || isAlreadyJoined}
          >
            <Text style={styles.joinBtnText}>
              {isAlreadyJoined ? 'Déjà inscrit' : isJoining ? 'Inscription...' : 'Rejoindre'}
            </Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <FontAwesome name="chevron-left" size={18} color={palette.black} />
        </Pressable>
        <Text style={styles.headerTitle}>Événement</Text>
      </View>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {renderBody()}
      </ScrollView>
    </SafeAreaView>
  );
}
