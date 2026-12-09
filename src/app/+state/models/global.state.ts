export interface GlobalState {
  isMobile: boolean;
  isDrawerOpened: boolean;
  layoutType: LayoutType;
  favoriteItemIds: number[];
  favoriteItemDetails: Record<number, FavoriteItemDetails>;
}

export interface FavoriteItemDetails {
  title: string;
  url?: string;
}

export enum LayoutType {
  Card = 'card',
  Grid = 'grid',
}
