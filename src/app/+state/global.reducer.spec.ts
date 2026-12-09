import { GlobalActions } from './global.actions';
import { globalReducer, initialState } from './global.reducer';

describe('globalReducer', () => {
  it('toggles favorite item ids', () => {
    const firstToggle = globalReducer(
      initialState,
      GlobalActions.toggleFavoriteItem({ itemId: 42, title: 'Saved story', url: 'https://example.com/story' }),
    );

    expect(firstToggle.favoriteItemIds).toEqual([42]);
    expect(firstToggle.favoriteItemDetails[42]).toEqual({
      title: 'Saved story',
      url: 'https://example.com/story',
    });

    const secondToggle = globalReducer(firstToggle, GlobalActions.toggleFavoriteItem({ itemId: 42 }));

    expect(secondToggle.favoriteItemIds).toEqual([]);
    expect(secondToggle.favoriteItemDetails[42]).toBeUndefined();
  });

  it('removes favorite item ids', () => {
    const stateWithFavorite = globalReducer(
      initialState,
      GlobalActions.toggleFavoriteItem({ itemId: 42, title: 'Saved story' }),
    );
    const stateWithoutFavorite = globalReducer(stateWithFavorite, GlobalActions.removeFavoriteItem({ itemId: 42 }));

    expect(stateWithoutFavorite.favoriteItemIds).toEqual([]);
    expect(stateWithoutFavorite.favoriteItemDetails[42]).toBeUndefined();
  });

  it('caches details only for favorited items', () => {
    const favoriteState = globalReducer(
      initialState,
      GlobalActions.toggleFavoriteItem({ itemId: 42 }),
    );
    const updatedState = globalReducer(
      favoriteState,
      GlobalActions.cacheFavoriteItemDetails({
        items: [
          { id: 42, title: 'Saved story' },
          { id: 43, title: 'Not favorited' },
        ],
      }),
    );

    expect(updatedState.favoriteItemDetails).toEqual({ 42: { title: 'Saved story', url: undefined } });
  });
});
