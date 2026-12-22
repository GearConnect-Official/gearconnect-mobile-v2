import { Image } from 'expo-image';
import { View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { avatarShape, styles } from '@/styles/profile.styles';
import { withCloudinaryAuto } from '@/utils/mediaUtils';

const { size, cut, border } = avatarShape;
const START = border / 2;
const END = size - border / 2;
// Contour tracé au milieu du liseré, coin bas-droit coupé.
const FRAME_POINTS = `${START},${START} ${END},${START} ${END},${size - cut} ${size - cut},${END} ${START},${END}`;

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
    <View style={styles.avatar}>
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
        <Polygon points={FRAME_POINTS} fill="none" stroke={borderColor} strokeWidth={border} />
      </Svg>
    </View>
  );
}
