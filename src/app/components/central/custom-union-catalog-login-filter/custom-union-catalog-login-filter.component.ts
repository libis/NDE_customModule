import { Component, OnDestroy, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription, merge } from 'rxjs';
import { NDEComponent } from 'src/app/decorators/nde-component.decorator';

/****************************************************************************************/
/*  Port of the Primo VE "custom-union-catalog-login" customization.                    */
/*                                                                                      */
/*  Only the institutions listed in the code table (View Labels) are shown in the       */
/*  union catalog login dialog. Keys, first one with a value wins:                      */
/*    <vid>.nde.custom.almaInstitutionsFilterInstCodeList                               */
/*    <vid>.nui.customization.almaInstitutionsFilterInstCodeList                        */
/*    nde.custom.almaInstitutionsFilterInstCodeList                                     */
/*    nui.customization.almaInstitutionsFilterInstCodeList                              */
/*  Value: comma separated institution codes, e.g. 32KUL_KHK,32KUL_KHM                  */
/*  No value -> the full list is shown.                                                 */
/*                                                                                      */
/*  The host's institution list can't be reached from a remote component (production    */
/*  build), so the rows are filtered with CSS on the code in each button's data-qa:     */
/*    button[data-qa="union-login-institution-btn-<CODE>"]                              */
/****************************************************************************************/

const BASE_KEYS = [
  'nde.custom.almaInstitutionsFilterInstCodeList',
  'nui.customization.almaInstitutionsFilterInstCodeList',
];

const STYLE_ID = 'style_union_login_institution_filter';
const LIST =
  'nde-union-view-login-form ul[data-qa="union-login-institution-list"]';

@NDEComponent({
  selector: 'nde-union-view-login-form',
  position: 'after',
  description:
    'Filters the union catalog login institution list on a code table label',
})
@Component({
  selector: 'custom-union-catalog-login-filter',
  standalone: true,
  template: '',
})
export class CustomUnionCatalogLoginFilterComponent
  implements OnInit, OnDestroy
{
  private sub = new Subscription();

  constructor(private translate: TranslateService) {}

  ngOnInit(): void {
    this.apply();

    // translations may arrive/change after the component is created
    this.sub.add(
      merge(
        this.translate.onLangChange,
        this.translate.onTranslationChange,
        this.translate.onDefaultLangChange,
      ).subscribe(() => this.apply()),
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    document.getElementById(STYLE_ID)?.remove();
  }

  /** Returns the translation, or '' when it is missing / NOT_DEFINED */
  private getValue(key: string): string {
    const v = this.translate.instant(key)?.trim();
    return v && v !== 'NOT_DEFINED' && v !== key ? v : '';
  }

  private getAllowedCodes(): string[] {
    const vid = new URLSearchParams(window.location.search).get('vid') ?? '';
    const keys = [
      ...(vid ? BASE_KEYS.map((k) => `${vid}.${k}`) : []),
      ...BASE_KEYS,
    ];
    const value = keys.map((k) => this.getValue(k)).find((v) => !!v) ?? '';
    return value
      .split(',')
      .map((c) => c.trim())
      .filter((c) => /^[A-Za-z0-9_:-]+$/.test(c));
  }

  private apply(): void {
    const codes = this.getAllowedCodes();
    document.getElementById(STYLE_ID)?.remove();

    if (!codes.length) {
      console.log('[UnionCatalogLoginFilter] no label -> full list');
      return;
    }

    const show = codes
      .map(
        (c) => `${LIST} > li:has([data-qa="union-login-institution-btn-${c}"])`,
      )
      .join(',\n');

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      ${LIST} > li { display: none !important; }
      ${show} { display: list-item !important; }
    `;
    document.head.appendChild(style);
    console.log('[UnionCatalogLoginFilter] showing only:', codes);
  }
}
