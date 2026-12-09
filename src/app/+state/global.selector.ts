import { createSelector, createFeatureSelector } from '@ngrx/store';
import { GlobalState } from './models/global.state';
export const GLOBAL_FEATURE_KEY = 'global';

export const state = createFeatureSelector<Readonly<GlobalState>>(GLOBAL_FEATURE_KEY);

export const selectIsMobile$ = createSelector(state, (state) => {
  return state.isMobile;
});

export const selectIsDrawerOpened$ = createSelector(state, (state) => {
  return state.isDrawerOpened;
});

export const selectLayoutType$ = createSelector(state, (state) => {
  return state.layoutType;
});

export const selectFavoriteItemIds$ = createSelector(state, (state) => {
  return state.favoriteItemIds;
});

export const selectFavoriteItemDetails$ = createSelector(state, (state) => {
  return state.favoriteItemDetails ?? {};
});
