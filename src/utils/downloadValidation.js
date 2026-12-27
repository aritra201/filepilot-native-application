/**
 * Validation for native download results (P1 #12).
 *
 * expo-file-system's DownloadResumable resolves with a local URI even for
 * HTTP error responses: the error body is written to the destination file
 * and the status is returned separately. Treating "has a URI" as success
 * therefore saved JSON error bodies as if they were the requested file.
 * These helpers decide success from the HTTP status (and expected size
 * when known) so the caller can discard error-body files.
 */

export function isSuccessfulDownloadStatus(status) {
  // Some platforms/paths may not report a status; only an explicitly
  // reported non-2xx status is treated as failure here. Size validation
  // below still guards the no-status case when the size is known.
  if (status == null) return true;
  return status >= 200 && status < 300;
}

/**
 * Returns { ok: true } or { ok: false, status, message }.
 * `expectedSize` 0/unknown skips the size check (e.g. folder ZIPs).
 */
export function validateDownloadResult(result, { expectedSize = 0, actualSize = null } = {}) {
  if (!result?.uri) {
    return { ok: false, status: result?.status ?? null, message: 'Download failed' };
  }

  const status = result.status ?? null;
  if (!isSuccessfulDownloadStatus(status)) {
    return {
      ok: false,
      status,
      message:
        status === 401 || status === 403
          ? 'Session expired or access denied. Please reconnect and try again.'
          : `Download failed (HTTP ${status})`,
    };
  }

  if (
    expectedSize > 0 &&
    actualSize != null &&
    actualSize !== expectedSize
  ) {
    return {
      ok: false,
      status,
      message: 'Downloaded file is incomplete. Please try again.',
    };
  }

  return { ok: true, status };
}
