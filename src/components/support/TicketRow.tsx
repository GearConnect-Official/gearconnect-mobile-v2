import { Pressable, View } from 'react-native';
import { Text, UnreadDot } from '@/components/ui';
import { styles } from '@/styles/supportScreen.styles';
import type { SupportTicket } from '@/types/support.types';
import { formatFeedTime } from '@/utils/dateUtils';
import { ticketStatusDisplay } from './ticketLabels';

interface Props {
  ticket: SupportTicket;
  onPress: (ticketId: number) => void;
}

/** Ligne d'un ticket : titre, état, date et dernier message. */
export default function TicketRow({ ticket, onPress }: Props) {
  const status = ticketStatusDisplay(ticket.status);

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => onPress(ticket.id)}
      accessibilityRole="button"
      accessibilityLabel={ticket.unread ? `${ticket.title}, nouvelle réponse` : undefined}
    >
      <View style={styles.rowTop}>
        {ticket.unread && <UnreadDot />}
        <Text variant="titleSmall" numberOfLines={1} style={styles.rowTitle}>
          {ticket.title}
        </Text>
        <Text variant="mono" color="textMuted">
          {formatFeedTime(ticket.updatedAt)}
        </Text>
      </View>
      <Text color={ticket.unread ? 'textPrimary' : 'textSecondary'} numberOfLines={1}>
        {ticket.lastMessage}
      </Text>
      <Text variant="micro" color={status.color}>
        {status.label}
      </Text>
    </Pressable>
  );
}
