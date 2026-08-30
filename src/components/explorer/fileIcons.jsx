import { Archive, File, FileText, Film, Folder, HardDrive, Image, Music } from 'lucide-react-native';
import { getFileCategory } from '../../utils/fileTypes';
import { isMountDeviceEntry } from '../../utils/storageDevice';
import { colors } from '../../theme/colors';

const colorMap = {
  folder: colors.onSurfaceVariant,
  video: colors.video,
  audio: colors.audio,
  image: colors.photos,
  docs: colors.documents,
  archive: colors.other,
  other: colors.other,
  storage: colors.primary,
};

const iconMap = {
  folder: Folder,
  video: Film,
  audio: Music,
  image: Image,
  docs: FileText,
  archive: Archive,
  other: File,
  storage: HardDrive,
};

function resolveEntryVisual(entry) {
  if (isMountDeviceEntry(entry)) {
    return { category: 'storage', Icon: HardDrive };
  }
  const category = getFileCategory(entry.name, entry.type);
  return { category, Icon: iconMap[category] || File };
}

export function FileTypeIcon({ entry, size = 48, filled = false }) {
  const { category, Icon } = resolveEntryVisual(entry);
  const color = colorMap[category] || colorMap.other;
  const useFilledFolder = filled && category === 'folder';

  return (
    <Icon
      size={size}
      color={color}
      fill={useFilledFolder ? color : 'none'}
      strokeWidth={useFilledFolder ? 1 : 1.5}
    />
  );
}
