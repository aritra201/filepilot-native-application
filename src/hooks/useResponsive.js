import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { breakpoints, layout } from '../theme/spacing';

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isPhone = width < breakpoints.md;
    const isTablet = width >= breakpoints.md && width < breakpoints.lg;
    const isDesktop = width >= breakpoints.lg;

    const contentPadding = isPhone ? 16 : layout.gutter;
    const serverColumns = width >= breakpoints.lg ? 3 : width >= breakpoints.md ? 2 : 1;
    const fileGridColumns =
      width >= breakpoints.xl ? 5 : width >= breakpoints.lg ? 4 : width >= breakpoints.sm ? 3 : 2;

    return {
      width,
      height,
      isPhone,
      isTablet,
      isDesktop,
      contentPadding,
      serverColumns,
      fileGridColumns,
      showPermanentDrawer: width >= breakpoints.md,
      showInlineSearch: width >= breakpoints.lg,
    };
  }, [width, height]);
}
