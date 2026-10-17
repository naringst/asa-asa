import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

type BookCoverProps = {
  title: string;
  imageUrl?: string | null;
  width?: number;
};

export function BookCover({ title, imageUrl, width = 150 }: BookCoverProps) {
  const height = Math.round(width * 1.53);

  return (
    <View style={[styles.wrap, { width: width + 28, height: height + 18 }]}>
      <View style={[styles.backplate, { width, height }]} />
      <Image
        accessibilityLabel={`${title} 표지`}
        cachePolicy="memory-disk"
        contentFit="cover"
        source={imageUrl ? { uri: imageUrl } : undefined}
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
