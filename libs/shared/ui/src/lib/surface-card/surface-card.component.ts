import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Supported visual elevation variants for the Matcha Sage surface card primitive.
 */
export type SurfaceCardTone = 'default' | 'elevated' | 'accent';

/**
 * Base Matcha Sage Expressive surface container used across mobile screens.
 */
@Component({
  selector: 'fos-surface-card',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './surface-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-tone]': 'tone()',
  },
})
export class SurfaceCardComponent {
  /**
   * Visual surface tone mapped to semantic `--fos-*` CSS custom properties.
   */
  public readonly tone = input<SurfaceCardTone>('default');
}
