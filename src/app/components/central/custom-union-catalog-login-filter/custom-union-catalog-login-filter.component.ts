import { Component, DoCheck, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription, merge } from 'rxjs';
import { NDEComponent } from 'src/app/decorators/nde-component.decorator';

/****************************************************************************************/
/*  Port of the Primo VE "custom-union-catalog-login" customization.                    */
/*                                                                                      */
/*  The institutions shown in the (union catalog) login dialog are configured per view  */
/*  in the code table:                                                                  */
/*    nde.custom.almaInstitutionsFilterInstCodeList          (preferred NDE key)        */
/*    nui.customization.almaInstitutionsFilterInstCodeList   (legacy Primo VE key)      */
/*  Value: comma separated list of institution codes that may appear.                   */
/*  e.g. 32KUL_LIBIS_NETWORK:DOKS_UNION_NDE                                             */
/*                                                                                      */
/*  When the label is missing / NOT_DEFINED nothing is filtered.                        */
/****************************************************************************************/

const BASE_KEYS = [
  'nde.custom.almaInstitutionsFilterInstCodeList',
  'nui.customization.almaInstitutionsFilterInstCodeList',
];

/**
 * Keys to try, in order. View Labels rows are prefixed with the view
 * (e.g. 32KUL_LIBIS_NETWORK:DOKS_NDE_UNION.nui.customization...), so try the
 * view-prefixed keys first, then the plain keys (same approach as
 * style-config.event.ts for nde.custom.primaryColor).
 */
function labelKeys(): string[] {
  const vid = new URLSearchParams(window.location.search).get('vid') ?? '';
  return [...(vid ? BASE_KEYS.map((k) => `${vid}.${k}`) : []), ...BASE_KEYS];
}

/** Host property names that may hold the institution list (VE name first). */
const KNOWN_LIST_PROPS = [
  'unionCatalogInstitutionsList',
  '_unionCatalogInstitutionsList',
  'institutionsList',
  'institutions',
];

/** Marker on a filtered array, pointing back to the unfiltered original. */
const ORIGINAL = '__libisOriginalInstList';

@NDEComponent({
  selector: 'nde-login',
  position: 'after',
  description:
    'Filters the union catalog login institution list on a per-view code table label',
})
@Component({
  selector: 'custom-union-catalog-login-filter',
  standalone: true,
  template: '',
})
export class CustomUnionCatalogLoginFilterComponent
  implements OnInit, DoCheck, OnDestroy
{
  @Input() hostComponent!: any;

  private allowedCodes: string[] = [];
  private sub = new Subscription();

  constructor(private translate: TranslateService) {}

  ngOnInit(): void {
    this.readAllowedCodes();

    // translations may arrive/change after the component is created
    this.sub.add(
      merge(
        this.translate.onLangChange,
        this.translate.onTranslationChange,
        this.translate.onDefaultLangChange,
      ).subscribe(() => {
        this.readAllowedCodes();
        this.applyFilter(true);
      }),
    );

    this.applyFilter();
  }

  /** The host can (re)load its institution list at any time, so check on every CD run. */
  ngDoCheck(): void {
    this.applyFilter();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  /** Returns the translation, or '' when it is missing / NOT_DEFINED */
  private getValue(key: string): string {
    const v = this.translate.instant(key)?.trim();
    return v && v !== 'NOT_DEFINED' && v !== key ? v : '';
  }

  private readAllowedCodes(): void {
    const keys = labelKeys();
    const key = keys.find((k) => !!this.getValue(k));
    const value = key ? this.getValue(key) : '';
    this.allowedCodes = value
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    console.log(
      '[UnionCatalogLoginFilter] allowed codes from',
      key ?? `none of ${keys.join(', ')}`,
      this.allowedCodes,
    );
  }

  /**
   * @param force re-filter lists that were already filtered (used when the label changed)
   */
  private applyFilter(force = false): void {
    const host = this.hostComponent;
    if (!host) return;

    for (const prop of this.findInstitutionLists(host)) {
      const raw = host[prop];
      const isSignal =
        typeof raw === 'function' && typeof raw.set === 'function';
      const current = isSignal ? raw() : raw;
      if (!Array.isArray(current)) continue;

      const alreadyFiltered = ORIGINAL in current;
      if (alreadyFiltered && !force) continue;

      const original: any[] = alreadyFiltered
        ? (current as any)[ORIGINAL]
        : current;

      // no label for this view -> restore / keep the full list
      if (!this.allowedCodes.length) {
        if (alreadyFiltered)
          isSignal ? raw.set(original) : (host[prop] = original);
        continue;
      }

      const filtered = original.filter((inst: any) =>
        this.allowedCodes.includes(inst?.code),
      );
      Object.defineProperty(filtered, ORIGINAL, { value: original });

      console.log(
        `[UnionCatalogLoginFilter] ${prop}: ${original.length} -> ${filtered.length} institutions`,
      );

      if (isSignal) raw.set(filtered);
      else host[prop] = filtered;
    }
  }

  /** Names of host properties that look like an institution list. */
  private findInstitutionLists(host: any): string[] {
    const props = new Set<string>(KNOWN_LIST_PROPS.filter((p) => p in host));

    for (const prop of Object.keys(host)) {
      if (!/institution/i.test(prop)) continue;
      const raw = host[prop];
      const value =
        typeof raw === 'function' && typeof raw.set === 'function'
          ? raw()
          : raw;
      if (
        Array.isArray(value) &&
        value.some((v) => v && typeof v === 'object' && 'code' in v)
      ) {
        props.add(prop);
      }
    }

    return Array.from(props);
  }
}
