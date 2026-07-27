import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from './translate';

@Pipe({
  name: 'translate',
  pure: false, // impur : se ré-évalue à chaque cycle pour réagir au changement de langue
  standalone: true,
})
export class TranslatePipe implements PipeTransform {
  private translate = inject(TranslateService);

  transform(key: string): string {
    return this.translate.t(key);
  }
}
