import { colors } from '../theme/colors';

const NETWORK_STYLES = {
  tailscale: {
    label: 'Tailscale',
    iconBg: 'rgba(167,139,250,0.1)',
    iconBorder: 'rgba(167,139,250,0.4)',
    iconColor: colors.audio,
    badgeBg: 'rgba(167,139,250,0.15)',
    badgeBorder: 'rgba(167,139,250,0.35)',
    badgeColor: colors.audio,
  },
  local: {
    label: 'Local',
    iconBg: 'rgba(91,140,255,0.1)',
    iconBorder: 'rgba(91,140,255,0.4)',
    iconColor: colors.video,
    badgeBg: 'rgba(91,140,255,0.15)',
    badgeBorder: 'rgba(91,140,255,0.35)',
    badgeColor: colors.video,
  },
  remote: {
    label: 'Remote',
    iconBg: 'rgba(245,164,98,0.1)',
    iconBorder: 'rgba(245,164,98,0.4)',
    iconColor: colors.documents,
    badgeBg: 'rgba(245,164,98,0.15)',
    badgeBorder: 'rgba(245,164,98,0.35)',
    badgeColor: colors.documents,
  },
};

function isPrivateIpv4(host) {
  const parts = host.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return false;
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 127) return true;
  return false;
}

function isTailscaleIpv4(host) {
  return /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}$/.test(host);
}

export function getServerNetworkTag(host) {
  const value = (host || '').trim().toLowerCase();
  if (!value) return { kind: 'remote', ...NETWORK_STYLES.remote };

  if (isTailscaleIpv4(value)) {
    return { kind: 'tailscale', ...NETWORK_STYLES.tailscale };
  }

  if (value === 'localhost' || isPrivateIpv4(value)) {
    return { kind: 'local', ...NETWORK_STYLES.local };
  }

  return { kind: 'remote', ...NETWORK_STYLES.remote };
}
