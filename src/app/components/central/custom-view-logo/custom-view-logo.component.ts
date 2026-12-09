import { Component, ViewEncapsulation, Inject, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { NDEComponent } from 'src/app/decorators/nde-component.decorator';
import { SHELL_ROUTER } from 'src/app/injection-tokens';

/** How the logo link should behave, derived from the target URL. */
interface LogoLink {
  href: string; // value for the <a href>
  external: boolean; // other origin -> open in a new tab
  routerUrl: string | null; // NDE route (relative to the NDE base) -> navigate in-app
}

@NDEComponent({
  selector: 'nde-logo',
  position: 'replace',
  viewPattern: /32KUL_.*:.*/,
})
@Component({
  selector: 'custom-view-logo',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './custom-view-logo.component.html',
  styleUrl: './custom-view-logo.component.scss',
  encapsulation: ViewEncapsulation.None, // To make the style global and not scoped (hide the original nde-logo)
})
export class ViewLogoComponent {
  private defaultLogo = '/nde/custom/assets/images/default-logo.png';
  private failedSrc = '';
  private dashedVid = '';

  // cache: the getters below run on every change detection
  private cachedRaw: string | null = null;
  private cachedLink!: LogoLink;

  constructor(
    private translate: TranslateService,
    @Optional() @Inject(SHELL_ROUTER) private shellRouter: Router | null,
  ) {
    const bootstrapCfg = (window as any).__BOOTSTRAP_CFG__ ?? {};
    this.defaultLogo = `/nde/custom/${bootstrapCfg['nzVid']}-CENTRAL_PACKAGE/assets/images/default-logo.png`;
    this.dashedVid = bootstrapCfg['dashedVid'];
  }

  /**
   * Target of the logo: code table label nui.customization.institutionWebsiteUrl.
   * When it is not filled in, fall back to the landing page of the current view.
   */
  get link(): LogoLink {
    const raw = this.fromCodeTable('nui.customization.institutionWebsiteUrl');
    if (raw !== this.cachedRaw) {
      this.cachedRaw = raw;
      this.cachedLink = this.resolveLink(raw);
    }
    return this.cachedLink;
  }

  /**
   * Plain left click on a link inside NDE: let the shell router handle it, so the
   * app does not reload. Ctrl/Cmd/Shift/middle click keep the browser's default
   * (e.g. "open in new tab"), and external links are never intercepted.
   */
  onLogoClick(ev: MouseEvent): void {
    const link = this.link;
    if (link.external || !link.routerUrl || !this.shellRouter) return;
    if (ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey)
      return;

    ev.preventDefault();
    this.shellRouter.navigateByUrl(link.routerUrl).catch((err) => {
      console.warn(
        '[ViewLogoComponent] router navigation failed, full page load instead',
        err,
      );
      window.location.href = link.href;
    });
  }

  get logoSrc(): string {
    let src =
      this.fromCodeTable(`nde.custom.library.logo.src`) || this.defaultLogo;
    src = src.replace('{{dashedVid}}', this.dashedVid.replace(/_NDE$/, ''));

    // if this exact URL already failed to load, use the default instead
    return src === this.failedSrc ? this.defaultLogo : src;
  }

  onImgError(): void {
    const current = this.logoSrc;
    if (current !== this.defaultLogo) {
      this.failedSrc = current;
    }
  }

  private resolveLink(raw: string): LogoLink {
    const ndeBase = this.ndeBasePath(); // e.g. "/nde/"
    const vid = this.currentVid();

    let url: URL;
    try {
      url = new URL(raw || `${ndeBase}home`, window.location.href);
    } catch {
      url = new URL(`${ndeBase}home`, window.location.href);
    }

    // mailto:, tel:, ... : leave to the browser, no new tab
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { href: url.href, external: false, routerUrl: null };
    }

    // different hostname = outside Limo -> new tab
    if (url.hostname !== window.location.hostname) {
      return { href: url.href, external: true, routerUrl: null };
    }

    // same host but not an NDE page (e.g. "/" or /discovery/...): same tab, normal page load
    if (!url.pathname.startsWith(ndeBase)) {
      return { href: url.href, external: false, routerUrl: null };
    }

    // NDE page: make sure the view is kept, then navigate with the router
    if (!url.searchParams.has('vid') && vid) {
      url.searchParams.set('vid', vid);
    }
    const routerUrl =
      '/' + url.pathname.slice(ndeBase.length) + url.search + url.hash;
    return { href: url.href, external: false, routerUrl };
  }

  /** Path the NDE app is served from, taken from the host page's <base href>. */
  private ndeBasePath(): string {
    try {
      const path = new URL(document.baseURI).pathname;
      if (path && path !== '/') return path.endsWith('/') ? path : path + '/';
    } catch {
      /* ignore */
    }
    return '/nde/';
  }

  private currentVid(): string {
    return new URLSearchParams(window.location.search).get('vid') ?? '';
  }

  // Same checks as in the alert component: empty, NOT_DEFINED, or key echoed back
  private fromCodeTable(key: string): string {
    const value = this.translate.instant(key);
    return !value || value === 'NOT_DEFINED' || value === key ? '' : value;
  }
}
