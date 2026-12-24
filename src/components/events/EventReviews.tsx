import { Feather } from '@expo/vector-icons';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/eventDetail.styles';
import { iconSize } from '@/styles/sizing';
import type { EventReview } from '@/types/event.types';
import { formatRating, getReviewSummary } from '@/utils/eventUtils';

interface Props {
  reviews: EventReview[];
}

/** Avis d'un événement : note moyenne et nombre d'avis en tête, puis auteur, note et texte de chacun. */
export default function EventReviews({ reviews }: Props) {
  if (reviews.length === 0) {
    return <Text color="textSecondary">Aucun avis pour le moment</Text>;
  }

  const { average, count } = getReviewSummary(reviews);

  return (
    <>
      <View style={styles.meta}>
        <Feather name="star" size={iconSize.sm} color={colors.warning} />
        <Text variant="statSmall">{formatRating(average)}</Text>
        <Text color="textSecondary">({count} avis)</Text>
      </View>
      {reviews.map((review) => (
        <View key={`${review.eventId}-${review.userId}`} style={styles.review}>
          <View style={styles.meta}>
            <Text style={styles.rowText} numberOfLines={1}>
              {review.user.name ?? review.user.username}
            </Text>
            <Feather name="star" size={iconSize.sm} color={colors.warning} />
            <Text variant="mono">{review.note}/5</Text>
          </View>
          <Text color="textSecondary">{review.description}</Text>
        </View>
      ))}
    </>
  );
}
