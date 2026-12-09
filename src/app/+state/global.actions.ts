import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { FavoriteItemDetails, LayoutType } from './models/global.state';

export const GlobalActions = createActionGroup({
  source: 'Global',
  events: {
    'Set is mobile view': props<{ isMobile: boolean }>(),
    'Toggle drawer': emptyProps(),
    'Set layout type': props<{ layoutType: LayoutType }>(),
    'Refresh initial page data': emptyProps(),
    'Toggle favorite item': props<{ itemId: number; title?: string; url?: string }>(),
    'Remove favorite item': props<{ itemId: number }>(),
    'Cache favorite item details': props<{ items: Array<{ id: number } & FavoriteItemDetails> }>(),
  },
});
