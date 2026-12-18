import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/mediaCarousel.styles';
import { iconSize } from '@/styles/sizing';
import type { MediaType } from '@/types/post.types';
import { withCloudinaryAuto } from '@/utils/mediaUtils';

export interface CarouselItem {
  uri: string;
  type: MediaType;
}

interface Props {
  items: CarouselItem[];
  active?: boolean;
}

interface VideoSlideProps {
  uri: string;
  width: number;
  shouldPlay: boolean;
}

/** Une slide vidéo : autoplay avec son en boucle quand visible, contrôles natifs. */
function CarouselVideo({ uri, width, shouldPlay }: VideoSlideProps) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    // 'doNotMix' demande le focus audio : indispensable pour que le son sorte
    // sur Android (sur iOS le son passe même en 'auto').
    p.audioMixingMode = 'doNotMix';
  });

  useEffect(() => {
    if (shouldPlay) player.play();
    else player.pause();
  }, [shouldPlay, player]);

  return (
    <VideoView
      player={player}
      style={[styles.slide, { width }]}
      contentFit="cover"
      nativeControls
    />
  );
}

type ImageStatus = 'loading' | 'loaded' | 'error';

interface ImageSlideProps {
  uri: string;
  width: number;
}

/** Une slide image : spinner pendant le chargement, visuel d'erreur (touchable pour réessayer) si elle échoue. */
function CarouselImage({ uri, width }: ImageSlideProps) {
  const [status, setStatus] = useState<ImageStatus>('loading');
  // Changer la clé force expo-image à refaire la requête.
  const [attempt, setAttempt] = useState(0);

  const retry = () => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  };

  return (
    <View style={[styles.slide, { width }]}>
      {status !== 'error' && (
        <Image
          key={attempt}
          source={withCloudinaryAuto(uri)}
          style={styles.fill}
          contentFit="cover"
          transition={150}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />
      )}

      {status === 'loading' && (
        <View style={styles.overlay} pointerEvents="none">
          <ActivityIndicator color={colors.accent} />
        </View>
      )}

      {status === 'error' && (
        <Pressable
          style={styles.overlay}
          onPress={retry}
          accessibilityRole="button"
          accessibilityLabel="Photo indisponible, toucher pour réessayer"
        >
          <Feather name="image" size={iconSize.xxl} color={colors.textMuted} />
          <Text style={styles.errorTitle}>Photo indisponible</Text>
          <Text style={styles.errorHint}>Toucher pour réessayer</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Carrousel horizontal "page par page" pour images (expo-image) et vidéos (expo-video). */
export default function MediaCarousel({ items, active = false }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  // Largeur réelle du conteneur : le carrousel peut être plus étroit que l'écran (ex. avec les marges du feed).
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
  const width = measuredWidth ?? windowWidth;
  const [index, setIndex] = useState(0);

  if (items.length === 0) return null;

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const onLayout = (e: LayoutChangeEvent) => setMeasuredWidth(e.nativeEvent.layout.width);

  return (
    <View onLayout={onLayout}>
      <FlatList
        data={items}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        keyExtractor={(item, i) => `${item.uri}-${i}`}
        renderItem={({ item, index: slideIndex }) =>
          item.type === 'VIDEO' ? (
            <CarouselVideo
              uri={item.uri}
              width={width}
              shouldPlay={active && index === slideIndex}
            />
          ) : (
            <CarouselImage uri={item.uri} width={width} />
          )
        }
      />

      {items.length > 1 && (
        <View style={styles.dots}>
          {items.map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dots are positional indicators, no stable id available
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}
