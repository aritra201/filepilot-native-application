import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

function buildVideoHtml(url) {
  const safeUrl = JSON.stringify(url);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 100%; height: 100%; background: #000; overflow: hidden; }
  video {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #000;
  }
</style>
</head>
<body>
  <video
    id="player"
    controls
    playsinline
    webkit-playsinline
    preload="metadata"
  ></video>
  <script>
    (function () {
      var video = document.getElementById('player');
      function post(type) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(type);
        }
      }
      video.addEventListener('loadedmetadata', function () { post('ready'); });
      video.addEventListener('canplay', function () { post('ready'); });
      video.addEventListener('error', function () { post('error'); });
      video.src = ${safeUrl};
      video.load();
    })();
  </script>
</body>
</html>`;
}

/** HTML5 video in WebView — same engine as mobile Chrome, reliable for byte-range MP4 streaming. */
export function StreamVideoPlayer({ url, onReady, onError }) {
  if (!url) return null;

  return (
    <View style={styles.wrap}>
      <WebView
        source={{ html: buildVideoHtml(url), baseUrl: 'about:blank' }}
        style={styles.webview}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={['*']}
        onMessage={(event) => {
          const msg = event.nativeEvent.data;
          if (msg === 'ready') onReady?.();
          if (msg === 'error') onError?.();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    width: '100%',
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
});
