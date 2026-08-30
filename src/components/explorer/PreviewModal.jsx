import { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ResizeMode, Video } from 'expo-av';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Download, X } from 'lucide-react-native';
import { api } from '../../api/client';
import { filesApi } from '../../api/files';
import { apiErrorMessage } from '../../api/client';
import { useResponsive } from '../../hooks/useResponsive';
import { previewKind } from '../../utils/fileTypes';
import { AudioPlayer } from './AudioPlayer';
import { PageSpinner } from '../ui/Spinner';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

const STREAMING_KINDS = new Set(['video', 'audio']);

export function PreviewModal({ visible, serverId, entry, onClose, onDownload }) {
  const insets = useSafeAreaInsets();
  const { isPhone } = useResponsive();
  const [mediaUrl, setMediaUrl] = useState(null);
  const [textContent, setTextContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const kind = entry ? previewKind(entry.name, entry.type) : null;
  const usesDirectStream = kind && STREAMING_KINDS.has(kind);
  const isVideoPreview = kind === 'video';

  useEffect(() => {
    if (!visible || !entry || !serverId || !kind) return undefined;

    let cancelled = false;
    setLoading(true);
    setError('');
    setMediaUrl(null);
    setTextContent('');

    (async () => {
      try {
        if (usesDirectStream || kind === 'image' || kind === 'pdf') {
          const url = await filesApi.streamPreviewUrl(serverId, entry.path);
          if (!cancelled) setMediaUrl(url);
          return;
        }

        if (kind === 'text') {
          const res = await api.get(`/servers/${serverId}/files/stream`, {
            params: { path: entry.path },
            responseType: 'text',
            timeout: 120000,
          });
          if (!cancelled) setTextContent(res.data || '');
        }
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err, 'Could not load preview'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visible, serverId, entry, kind, usesDirectStream]);

  if (!visible || !entry) return null;

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="fullScreen"
      statusBarTranslucent={false}
    >
      <View
        style={[
          styles.root,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={1} ellipsizeMode="middle">
              {entry.name}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => onDownload(entry)}
              style={styles.downloadBtn}
              hitSlop={6}
              accessibilityLabel="Download file"
            >
              <Download size={16} color={colors.onSurface} />
              {!isPhone ? <Text style={styles.downloadText}>Download</Text> : null}
            </Pressable>
            <Pressable onPress={onClose} hitSlop={8} style={styles.closeBtn} accessibilityLabel="Close preview">
              <X size={20} color={colors.textMuted} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.body, isVideoPreview && styles.bodyVideo]}>
          {loading && !mediaUrl && !textContent && <PageSpinner />}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {mediaUrl && kind === 'image' && (
            <Image source={{ uri: mediaUrl }} style={styles.image} resizeMode="contain" />
          )}

          {mediaUrl && kind === 'video' && (
            <Video
              source={{ uri: mediaUrl }}
              style={styles.media}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay
              onLoad={() => setLoading(false)}
              onError={() => {
                setLoading(false);
                setError('Could not play video');
              }}
            />
          )}

          {mediaUrl && kind === 'audio' && (
            <AudioPlayer
              uri={mediaUrl}
              title={entry.name}
              size={entry.size || 0}
              onReady={() => setLoading(false)}
              onError={(message) => {
                setLoading(false);
                setError(message);
              }}
            />
          )}

          {mediaUrl && kind === 'pdf' && (
            <WebView source={{ uri: mediaUrl }} style={styles.webview} />
          )}

          {kind === 'text' && textContent ? (
            <ScrollView style={styles.textScroll} contentContainerStyle={styles.textContent}>
              <Text style={styles.text}>{textContent}</Text>
            </ScrollView>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
    gap: 12,
    minHeight: 52,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.onSurface,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLow,
  },
  downloadText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.onSurface,
  },
  closeBtn: {
    padding: 6,
    borderRadius: layout.radiusSm,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: colors.background,
  },
  bodyVideo: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  media: {
    flex: 1,
    width: '100%',
  },
  webview: {
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: layout.radiusMd,
  },
  textScroll: {
    flex: 1,
    width: '100%',
  },
  textContent: {
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: layout.radiusMd,
  },
  text: {
    fontSize: 14,
    color: colors.onSurface,
    fontFamily: 'monospace',
  },
  error: {
    fontSize: 14,
    color: colors.destructive,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
