import { View } from 'react-native';
import { Text } from '@/components/ui';
import { styles } from '@/styles/ticketScreen.styles';
import type { TicketMessage } from '@/types/support.types';
import { formatFeedTime } from '@/utils/dateUtils';

interface Props {
  message: TicketMessage;
}

/** Message d'un ticket : les miens à droite, ceux du support à gauche. */
export default function TicketMessageBubble({ message }: Props) {
  const { content, createdAt, isMine } = message;

  return (
    <View style={[styles.bubble, isMine ? styles.mine : styles.theirs]}>
      <View style={styles.bubbleHeader}>
        <Text variant="micro" color="textSecondary">
          {isMine ? 'Moi' : 'Support GearConnect'}
        </Text>
        <Text variant="mono" color="textMuted">
          {formatFeedTime(createdAt)}
        </Text>
      </View>
      <Text selectable>{content}</Text>
    </View>
  );
}
