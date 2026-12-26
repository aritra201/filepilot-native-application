import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { Music2, Pause, Play } from 'lucide-react-native';
import { formatBytes } from '../../utils/format';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

function formatTime(ms) {
  const value = Number(ms);
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const totalSec = Math.floor(value / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function displayTitle(name) {
  if (!name) return 'Audio track';
  return name.replace(/\.(mp3|m4a|wav|aac|flac|ogg)$/i, '');
}

async function configureAudioSession() {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    playsInSilentModeIOS: true,
    staysActiveInBackground: true,
    interruptionModeIOS: InterruptionModeIOS.DuckOthers,
    interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
    shouldDuckAndroid: true,
    playThroughEarpieceAndroid: false,
  });
}

export function AudioPlayer({ source, uri, title, size = 0, onReady, onError }) {
  const streamSource = source || (uri ? { uri } : null);
  const soundRef = useRef(null);
  const trackWidthRef = useRef(0);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);

  const onPlaybackStatus = useCallback(
    (status) => {
      if (!status.isLoaded) {
        if (status.error) onError?.('Could not play audio');
        return;
      }
      setPositionMs(status.positionMillis ?? 0);
      setDurationMs(status.durationMillis ?? 0);
      setIsPlaying(status.isPlaying);
      if (status.didJustFinish) {
        setIsPlaying(false);
        setPositionMs(status.durationMillis ?? 0);
      }
    },
    [onError]
  );

  useEffect(() => {
    let mounted = true;
    let sound = null;

    (async () => {
      if (!streamSource?.uri) return;
      try {
        await configureAudioSession();
        const created = await Audio.Sound.createAsync(
          streamSource,
          { shouldPlay: false, progressUpdateIntervalMillis: 500 },
          onPlaybackStatus
        );
        if (!mounted) {
          await created.sound.unloadAsync();
          return;
        }
        sound = created.sound;
        soundRef.current = sound;
        setLoading(false);
        onReady?.();
      } catch {
        if (mounted) {
          setLoading(false);
          onError?.('Could not play audio');
        }
      }
    })();

    return () => {
      mounted = false;
      soundRef.current = null;
      if (sound) {
        sound.unloadAsync().catch(() => {});
      }
    };
  }, [streamSource, onPlaybackStatus, onReady, onError]);

  const togglePlayback = async () => {
    const sound = soundRef.current;
    if (!sound) return;
    const status = await sound.getStatusAsync();
    if (!status.isLoaded) return;
    if (status.isPlaying) await sound.pauseAsync();
    else await sound.playAsync();
  };

  const seekToRatio = async (ratio) => {
    const sound = soundRef.current;
    if (!sound || !durationMs) return;
    const clamped = Math.min(1, Math.max(0, ratio));
    await sound.setPositionAsync(clamped * durationMs);
  };

  const progress = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.artwork}>
        <Music2 size={40} color={colors.audio} />
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {displayTitle(title)}
      </Text>
      {size > 0 ? <Text style={styles.meta}>{formatBytes(size)}</Text> : null}

      <View style={styles.controlsCard}>
        {loading ? (
          <ActivityIndicator color={colors.primaryContainer} style={styles.loader} />
        ) : (
          <>
            <Pressable onPress={togglePlayback} style={styles.playBtn} accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? (
                <Pause size={22} color="#fff" fill="#fff" />
              ) : (
                <Play size={22} color="#fff" fill="#fff" style={styles.playIcon} />
              )}
            </Pressable>

            <View style={styles.timeline}>
              <Text style={styles.time}>{formatTime(positionMs)}</Text>
              <Pressable
                style={styles.track}
                onLayout={(e) => {
                  trackWidthRef.current = e.nativeEvent.layout.width;
                }}
                onPress={(e) => {
                  const width = trackWidthRef.current;
                  if (!width) return;
                  seekToRatio(e.nativeEvent.locationX / width);
                }}
              >
                <View style={styles.trackBg}>
                  <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
                </View>
              </Pressable>
              <Text style={styles.time}>{formatTime(durationMs)}</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 14,
  },
  artwork: {
    width: 96,
    height: 96,
    borderRadius: layout.radiusXl,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: colors.onSurface,
    textAlign: 'center',
  },
  meta: {
    fontSize: 12,
    color: colors.textMuted,
  },
  controlsCard: {
    width: '100%',
    marginTop: 8,
    padding: 16,
    borderRadius: layout.radiusXl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 16,
  },
  loader: {
    paddingVertical: 12,
  },
  playBtn: {
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    marginLeft: 3,
  },
  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  time: {
    width: 42,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  track: {
    flex: 1,
    paddingVertical: 10,
  },
  trackBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceHighest,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primaryContainer,
  },
});
