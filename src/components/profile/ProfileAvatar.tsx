import { Image } from 'expo-image';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { avatarShape, styles } from '@/styles/profile.styles';
import { withCloudinaryAuto } from '@/utils/mediaUtils';

const { size, cut, border } = avatarShape;

interface Props {
  picture: string | null;
  username: string;
  /** Liseré rouge sur son propre profil, gris sur celui des autres. */
  highlighted?: boolean;
}

/** Avatar biseauté du profil : photo, ou initiales du pseudo si pas de photo. */
export default function ProfileAvatar({ picture, username, highlighted = false }: Props) {
  const borderColor = highlighted ? colors.accent : colors.borderStrong;

  return (
    <View style={[styles.avatar, { backgroundColor: borderColor }]}>
      <View style={styles.avatarInner}>
        {picture ? (
          <Image
            source={withCloudinaryAuto(picture)}
            style={styles.avatarImage}
            contentFit="cover"
          />
        ) : (
          <Text variant="title" color="textSecondary">
            {username.slice(0, 2)}
          </Text>
        )}
      </View>
      <View style={styles.avatarCut} />
      <Svg width={size} height={size} style={styles.avatarFrame}>
        <Line
          x1={size - cut}
          y1={size - border / 2}
          x2={size - border / 2}
          y2={size - cut}
          stroke={borderColor}
          strokeWidth={border}
        />
      </Svg>
    </View>
  );
}
