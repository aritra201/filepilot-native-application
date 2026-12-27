import { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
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
  await setAudioModeAsync({
    allowsRecording: false,
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    // Lock-screen controls (required for sustained Android background
    // playback) need an exclusive interruption mode in expo-audio, so the
    // old expo-av DuckOthers behaviour cannot be kept alongside them.
    interruptionMode: 'doNotMix',
    shouldRouteThroughEarpiece: false,
  });
}

export function AudioPlayer({ source, uri, title, size = 0, onReady, onError }) {
  // P2 #21: stable source identity + callback refs, so parent re-renders
  // (e.g. loading-state updates) never restart the player.
  const sourceUri = source?.uri || uri || null;
  const streamSource = useMemo(
    () => source || (uri ? { uri } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sourceUri]
  );
  const trackWidthRef = useRef(0);
  const readyNotifiedRef = useRef(false);
  const errorNotifiedRef = useRef(false);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  useEffect(() => {
    readyNotifiedRef.current = false;
    errorNotifiedRef.current = false;
  }, [sourceUri]);

  const player = useAudioPlayer(streamSource, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);

  const loading = !status.isLoaded && !status.error;
  const isPlaying = status.playing;
  const positionMs = (status.currentTime ?? 0) * 1000;
  const durationMs = (status.duration ?? 0) * 1000;

  useEffect(() => {
    configureAudioSession().catch(() => {});
  }, []);

  useEffect(() => {
    if (status.isLoaded && !readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onReadyRef.current?.();
    }
    if (status.error && !errorNotifiedRef.current) {
      errorNotifiedRef.current = true;
      onErrorRef.current?.('Could not play audio');
    }
  }, [status.isLoaded, status.error]);

  const togglePlayback = async () => {
    if (!status.isLoaded) return;
    if (status.playing) {
      player.pause();
      return;
    }
    if (status.didJustFinish) {
      await player.seekTo(0);
    }
    player.setActiveForLockScreen(true, { title: displayTitle(title) });
    player.play();
  };

  const seekToRatio = async (ratio) => {
    if (!durationMs) return;
    const clamped = Math.min(1, Math.max(0, ratio));
    await player.seekTo((clamped * durationMs) / 1000);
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
