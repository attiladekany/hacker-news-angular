import { ChangeDetectionStrategy, Component, DestroyRef, EventEmitter, OnInit, Output, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from 'src/app/components/card/card.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LayoutModule } from '@angular/cdk/layout';
import { ScrollNearEndDirective } from 'src/app/directives/scroll-near-end.directive';
import { Item } from 'src/typescript-angular-client-generated';
import { Store } from '@ngrx/store';
import {
  selectFavoriteItemDetails$,
  selectFavoriteItemIds$,
  selectIsDrawerOpened$,
  selectIsMobile$,
  selectLayoutType$,
} from 'src/app/+state/global.selector';
import { HeaderToolbarComponent } from '../../../components/header-toolbar/header-toolbar.component';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleChange, MatButtonToggleModule } from '@angular/material/button-toggle';
import { GlobalActions } from 'src/app/+state/global.actions';
import { LayoutType } from 'src/app/+state/models/global.state';
import { MatGridListModule } from '@angular/material/grid-list';
import { TileElementComponent } from 'src/app/components/tile-element/tile-element.component';
import { faUpRightAndDownLeftFromCenter } from '@fortawesome/free-solid-svg-icons';
import { URLPaths } from 'src/app/others/constants';
import { ItemService } from 'src/app/services/item.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, combineLatest, catchError, distinctUntilChanged, filter, map, switchMap, tap } from 'rxjs';
import { FavoriteItemDetails } from 'src/app/+state/models/global.state';

@Component({
  standalone: true,
  selector: 'app-layout',
  imports: [
    CommonModule,
    HeaderToolbarComponent,
    CardComponent,
    MatProgressSpinnerModule,
    LayoutModule,
    ScrollNearEndDirective,
    MatSidenavModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatGridListModule,
    TileElementComponent,
  ],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent implements OnInit {
  readonly title = input.required<string>();
  readonly entities = input.required<Item[]>();
  readonly isLoading = input.required<boolean>();
  @Output() readonly nearEnd = new EventEmitter<void>();

  private readonly _store = inject(Store);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _itemService = inject(ItemService);
  readonly small$ = this._store.select(selectIsMobile$);
  readonly isDrawerOpened$ = this._store.select(selectIsDrawerOpened$);
  readonly layoutType$ = this._store.select(selectLayoutType$);
  readonly favoriteItemIds$ = this._store.select(selectFavoriteItemIds$);
  readonly favoriteItemDetails$ = this._store.select(selectFavoriteItemDetails$);

  readonly LayoutType = LayoutType;
  readonly faUpRightFromSquare = faUpRightAndDownLeftFromCenter;
  readonly currentYear = new Date().getFullYear();

  ngOnInit(): void {
    combineLatest([this.favoriteItemIds$, this.favoriteItemDetails$])
      .pipe(
        map(([favoriteItemIds, favoriteItemDetails]) =>
          favoriteItemIds.filter((itemId) => !favoriteItemDetails[itemId]?.title),
        ),
        distinctUntilChanged(
          (previous, current) =>
            previous.length === current.length && previous.every((itemId, index) => itemId === current[index]),
        ),
        filter((missingItemIds) => missingItemIds.length > 0),
        switchMap((missingItemIds) =>
          this._itemService.getItemsByIds$(missingItemIds).pipe(
            map((items) =>
              items.flatMap((item) =>
                typeof item.id === 'number' && item.title?.trim()
                  ? [{ id: item.id, title: item.title.trim(), url: item.url }]
                  : [],
              ),
            ),
            tap((items) => {
              if (items.length > 0) {
                this._store.dispatch(GlobalActions.cacheFavoriteItemDetails({ items }));
              }
            }),
            catchError((error: unknown) => {
              console.error('Failed to load favorite item titles', error);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe();
  }

  onLayoutTypeChanged(event: MatButtonToggleChange): void {
    this._store.dispatch(GlobalActions.setLayoutType({ layoutType: event.value }));
  }

  onRemoveFavorite(itemId: number): void {
    this._store.dispatch(GlobalActions.removeFavoriteItem({ itemId }));
  }

  getFavoriteLinks(
    favoriteItemIds: number[],
    favoriteItemDetails: Record<number, FavoriteItemDetails>,
  ): Array<{ id: number; label: string; href: string }> {
    const entityMap = new Map(this.entities().map((item) => [item.id, item]));

    return favoriteItemIds.map((itemId) => {
      const item = entityMap.get(itemId);
      const details = favoriteItemDetails[itemId];
      const href = item?.url ?? details?.url ?? URLPaths.getHackerNewsItemUrl(itemId);
      const label = item?.title?.trim() || details?.title || 'Loading title...';

      return {
        id: itemId,
        label,
        href,
      };
    });
  }
}
