import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { LocaleDatePipe } from 'src/app/pipes/local-date.pipe';
import { Item } from 'src/typescript-angular-client-generated';
import { CommonModule } from '@angular/common';
import { URLPaths } from 'src/app/others/constants';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faClock, faNewspaper, faStar } from '@fortawesome/free-solid-svg-icons';

@Component({
  standalone: true,
  imports: [CommonModule, MatCardModule, LocaleDatePipe, FontAwesomeModule],
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  readonly item = input.required<Item>();
  readonly faClock = faClock;
  readonly faNewspaper = faNewspaper;
  readonly faStar = faStar;

  get itemUrl(): string | undefined {
    const item = this.item();
    return item.url || (typeof item.id === 'number' ? URLPaths.getHackerNewsItemUrl(item.id) : undefined);
  }

  onUrlClicked(): void {
    const url = this.itemUrl;
    if (!url) return;

    // if (!confirm(`Are you sure to open this page?\n${url}`)) return;

    window.open(url);
  }
}
