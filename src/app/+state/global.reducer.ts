import { createReducer, on } from '@ngrx/store';

import { GlobalActions } from './global.actions';
import { GlobalState, LayoutType } from './models/global.state';

export const initialState: Readonly<GlobalState> = {
  isMobile: true,
  isDrawerOpened: false,
  layoutType: LayoutType.Card,
  favoriteItemIds: [],
  favoriteItemDetails: {},
};

export const globalReducer = createReducer(
  initialState,
  on(GlobalActions.setIsMobileView, (state, { isMobile }) => ({ ...state, isMobile })),
  on(GlobalActions.toggleDrawer, (state) => ({ ...state, isDrawerOpened: !state.isDrawerOpened })),
  on(GlobalActions.setLayoutType, (state, { layoutType }) => ({ ...state, layoutType })),
  on(GlobalActions.toggleFavoriteItem, (state, { itemId, title, url }) => {
    const favoriteItemDetails = { ...(state.favoriteItemDetails ?? {}) };

    if (state.favoriteItemIds.includes(itemId)) {
      delete favoriteItemDetails[itemId];
      return {
        ...state,
        favoriteItemIds: state.favoriteItemIds.filter((favoriteId) => favoriteId !== itemId),
        favoriteItemDetails,
      };
    }

    const normalizedTitle = title?.trim();
    if (normalizedTitle) {
      favoriteItemDetails[itemId] = { title: normalizedTitle, url };
    }

    return {
      ...state,
      favoriteItemIds: [...state.favoriteItemIds, itemId],
      favoriteItemDetails,
    };
  }),
  on(GlobalActions.removeFavoriteItem, (state, { itemId }) => {
    const favoriteItemDetails = { ...(state.favoriteItemDetails ?? {}) };
    delete favoriteItemDetails[itemId];

    return {
      ...state,
      favoriteItemIds: state.favoriteItemIds.filter((favoriteId) => favoriteId !== itemId),
      favoriteItemDetails,
    };
  }),
  on(GlobalActions.cacheFavoriteItemDetails, (state, { items }) => {
    const favoriteItemDetails = { ...(state.favoriteItemDetails ?? {}) };

    for (const { id, title, url } of items) {
      const normalizedTitle = title.trim();
      if (state.favoriteItemIds.includes(id) && normalizedTitle) {
        favoriteItemDetails[id] = { title: normalizedTitle, url };
      }
    }

    return { ...state, favoriteItemDetails };
  })
);
