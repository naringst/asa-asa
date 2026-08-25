import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

const CURRENT_BOOK_COVER_URL =
  'https://image.aladin.co.kr/product/28784/70/cover500/8934949678_1.jpg';

type BookCoverProps = {
  title: string;
  width?: number;
};

export function BookCover({ title, width = 150 }: BookCoverProps) {
  const height = Math.round(width * 1.53);

  return (
    <View style={[styles.wrap, { width: width + 28, height: height + 18 }]}>
      <View style={[styles.backplate, { width, height }]} />
      <Image
        accessibilityLabel={`${title} 표지`}
        cachePolicy="memory-disk"
        contentFit="cover"
        source={{ uri: CURRENT_BOOK_COVER_URL }}
        style={[styles.cover, { width, height }]}
        transition={160}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  backplate: {
    position: 'absolute',
    borderRadius: 8,
    backgroundColor: '#D7DDEA',
    transform: [{ rotate: '-5deg' }, { translateX: -12 }],
  },
  cover: {
    borderRadius: 8,
    backgroundColor: '#E3E7EF',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 6,
  },
});
