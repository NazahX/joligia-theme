class LuxuryTheme {
  constructor() {
    this.body = document.body;
    this.header = document.querySelector('[data-site-header]');
    this.cartDrawer = document.querySelector('[data-cart-drawer]');
    this.searchPanel = document.querySelector('[data-search-panel]');
    this.mobileMenu = document.querySelector('[data-mobile-menu]');

    this.bindGlobalUI();
    this.bindProductForms();
    this.bindCartActions();
    this.bindProductGallery();
    this.bindQuantityInputs();
    this.bindNavigationDropdowns();
    this.bindCollectionControls();
    this.bindVariantSelectors();
    this.bindProductMobileBar();
    this.handleStickyHeader();
  }

  bindGlobalUI() {
    document.addEventListener('click', (event) => {
      const openDrawer = event.target.closest('[data-drawer-open]');
      const closeDrawer = event.target.closest('[data-drawer-close]');
      const openSearch = event.target.closest('[data-search-open]');
      const closeSearch = event.target.closest('[data-search-close]');
      const menuToggle = event.target.closest('[data-mobile-menu-toggle]');

      if (openDrawer) {
        event.preventDefault();
        this.lastTrigger = openDrawer;
        this.openCartDrawer();
      }

      if (closeDrawer) {
        event.preventDefault();
        this.closeCartDrawer();
      }

      if (openSearch) {
        event.preventDefault();
        this.lastTrigger = openSearch.closest('[data-mobile-menu]')
          ? document.querySelector('[aria-controls="MobileMenu"]')
          : openSearch;
        this.openSearchPanel();
      }

      if (closeSearch) {
        event.preventDefault();
        this.closeSearchPanel();
      }

      if (menuToggle) {
        event.preventDefault();
        if (this.mobileMenu?.hasAttribute('open')) {
          this.closeMobileMenu();
        } else {
          this.lastTrigger = menuToggle;
          this.toggleMobileMenu();
        }
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.closeCartDrawer();
        this.closeSearchPanel();
        this.closeMobileMenu();
        this.closeNavigationDropdowns();
        this.closeFacetDropdowns();
      }

      if (event.key === 'Tab') {
        this.trapFocus(event);
      }
    });
  }

  handleStickyHeader() {
    if (!this.header) return;

    const onScroll = () => {
      if (window.scrollY > 16) {
        this.header.classList.add('is-stuck');
      } else {
        this.header.classList.remove('is-stuck');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  openCartDrawer() {
    if (!this.cartDrawer) return;
    const wasOpen = this.cartDrawer.classList.contains('is-open');
    this.closeSearchPanel(false);
    this.closeMobileMenu(false);
    this.cartDrawer.inert = false;
    this.cartDrawer.setAttribute('aria-hidden', 'false');
    this.cartDrawer.classList.add('is-open');
    this.syncOverflowLock();
    if (!wasOpen) this.focusFirstControl(this.cartDrawer);
  }

  closeCartDrawer(restoreFocus = true) {
    if (!this.cartDrawer) return;
    const wasOpen = this.cartDrawer.classList.contains('is-open');
    this.cartDrawer.classList.remove('is-open');
    this.cartDrawer.setAttribute('aria-hidden', 'true');
    this.cartDrawer.inert = true;
    this.syncOverflowLock();
    if (restoreFocus && wasOpen) this.restoreFocus();
  }

  openSearchPanel() {
    if (!this.searchPanel) return;
    this.closeCartDrawer(false);
    this.closeMobileMenu(false);
    this.searchPanel.inert = false;
    this.searchPanel.setAttribute('aria-hidden', 'false');
    this.searchPanel.classList.add('is-open');
    this.syncOverflowLock();
    const input = this.searchPanel.querySelector('input[type="search"]');
    if (input) input.focus();
  }

  closeSearchPanel(restoreFocus = true) {
    if (!this.searchPanel) return;
    const wasOpen = this.searchPanel.classList.contains('is-open');
    this.searchPanel.classList.remove('is-open');
    this.searchPanel.setAttribute('aria-hidden', 'true');
    this.searchPanel.inert = true;
    this.syncOverflowLock();
    if (restoreFocus && wasOpen) this.restoreFocus();
  }

  toggleMobileMenu() {
    if (!this.mobileMenu) return;
    if (this.mobileMenu.hasAttribute('open')) {
      this.closeMobileMenu();
    } else {
      this.closeCartDrawer(false);
      this.closeSearchPanel(false);
      this.mobileMenu.inert = false;
      this.mobileMenu.setAttribute('aria-hidden', 'false');
      this.mobileMenu.setAttribute('open', 'open');
      document.querySelector('[aria-controls="MobileMenu"]')?.setAttribute('aria-expanded', 'true');
      this.syncOverflowLock();
      this.focusFirstControl(this.mobileMenu);
    }
  }

  closeMobileMenu(restoreFocus = true) {
    if (!this.mobileMenu) return;
    const wasOpen = this.mobileMenu.hasAttribute('open');
    this.mobileMenu.removeAttribute('open');
    this.mobileMenu.setAttribute('aria-hidden', 'true');
    this.mobileMenu.inert = true;
    document.querySelector('[aria-controls="MobileMenu"]')?.setAttribute('aria-expanded', 'false');
    this.syncOverflowLock();
    if (restoreFocus && wasOpen) this.restoreFocus();
  }

  syncOverflowLock() {
    const isLocked =
      this.cartDrawer?.classList.contains('is-open') ||
      this.searchPanel?.classList.contains('is-open') ||
      this.mobileMenu?.hasAttribute('open');

    this.body.classList.toggle('overflow-hidden', Boolean(isLocked));
  }

  focusFirstControl(container) {
    window.requestAnimationFrame(() => {
      const firstControl = container.querySelector('[data-drawer-close]:not(.drawer-backdrop), [data-search-close], input, button, a[href]');
      firstControl?.focus();
    });
  }

  restoreFocus() {
    if (this.lastTrigger && document.contains(this.lastTrigger)) {
      this.lastTrigger.focus();
    }
  }

  trapFocus(event) {
    const overlay = this.getOpenOverlay();
    if (!overlay) return;

    const focusable = [...overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.tabIndex >= 0 && !element.hidden && element.offsetParent !== null);

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  getOpenOverlay() {
    if (this.cartDrawer?.classList.contains('is-open')) return this.cartDrawer;
    if (this.searchPanel?.classList.contains('is-open')) return this.searchPanel;
    if (this.mobileMenu?.hasAttribute('open')) return this.mobileMenu;
    return null;
  }

  bindNavigationDropdowns() {
    document.addEventListener('click', (event) => {
      const summary = event.target.closest('[data-nav-dropdown] > summary');
      if (summary) {
        const current = summary.parentElement;
        document.querySelectorAll('[data-nav-dropdown][open]').forEach((dropdown) => {
          if (dropdown !== current) dropdown.removeAttribute('open');
        });
      } else if (!event.target.closest('[data-nav-dropdown]')) {
        this.closeNavigationDropdowns();
      }
    });
  }

  closeNavigationDropdowns() {
    document.querySelectorAll('[data-nav-dropdown][open]').forEach((dropdown) => dropdown.removeAttribute('open'));
  }

  bindProductForms() {
    document.querySelectorAll('[data-product-form]').forEach((form) => {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const submitButton = form.querySelector('[type="submit"]');
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.classList.add('is-disabled');
        }

        try {
          const formData = new FormData(form);
          formData.append('sections', 'cart-drawer');

          const response = await fetch(window.theme.routes.cartAdd, {
            method: 'POST',
            headers: {
              Accept: 'application/json'
            },
            body: formData
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.description || window.theme.strings.cartError);
          }

          await this.refreshSections();
          this.openCartDrawer();
          this.announce(window.theme.strings.addedToCart);

          if (submitButton) {
            submitButton.textContent = window.theme.strings.addedToCart;
            window.setTimeout(() => {
              submitButton.textContent = window.theme.strings.addToCart;
            }, 1800);
          }
        } catch (error) {
          console.error(error);
          this.announce(error.message || window.theme.strings.cartError, true);
        } finally {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.classList.remove('is-disabled');
          }
          this.bindCartActions();
        }
      });
    });
  }

  bindCartActions() {
    document.querySelectorAll('[data-cart-quantity]').forEach((button) => {
      button.onclick = async (event) => {
        event.preventDefault();
        const line = button.dataset.line;
        const quantity = Number(button.dataset.quantity);
        await this.updateCartLine(line, quantity, button);
      };
    });

    document.querySelectorAll('[data-cart-remove]').forEach((button) => {
      button.onclick = async (event) => {
        event.preventDefault();
        const line = button.dataset.line;
        await this.updateCartLine(line, 0, button);
      };
    });
  }

  async updateCartLine(line, quantity, trigger) {
    if (this.isUpdatingCart) return;
    this.isUpdatingCart = true;
    const lineItem = trigger?.closest('[data-cart-line]');
    const action = trigger?.dataset.cartAction;
    lineItem?.classList.add('is-updating');
    lineItem?.setAttribute('aria-busy', 'true');
    this.cartDrawer?.querySelector('[data-cart-drawer-root]')?.setAttribute('aria-busy', 'true');

    try {
      const response = await fetch(window.theme.routes.cartChange, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ line, quantity })
      });

      if (!response.ok) throw new Error('Cart update error');

      await this.refreshSections();
      this.openCartDrawer();
      this.bindCartActions();
      this.announce(quantity === 0 ? 'Piece removed from your bag.' : 'Bag updated.');

      if (quantity > 0 && action) {
        const updatedControl = this.cartDrawer?.querySelector(
          `[data-cart-quantity][data-line="${line}"][data-cart-action="${action}"]`
        );
        updatedControl?.focus();
      } else {
        this.cartDrawer?.querySelector('[data-drawer-close]')?.focus();
      }
    } catch (error) {
      console.error(error);
      this.announce(window.theme.strings.cartError, true);
    } finally {
      this.isUpdatingCart = false;
      lineItem?.classList.remove('is-updating');
      lineItem?.removeAttribute('aria-busy');
      this.cartDrawer?.querySelector('[data-cart-drawer-root]')?.removeAttribute('aria-busy');
    }
  }

  async refreshSections() {
    await Promise.all([this.refreshHeader(), this.refreshCartDrawer()]);
  }

  async refreshHeader() {
    const headerContainer = document.querySelector('[data-header-root]');
    if (!headerContainer) return;

    const response = await fetch(`${window.location.origin}${window.location.pathname}?section_id=site-header`, { cache: 'no-store' });
    if (!response.ok) return;
    const html = await response.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const updated = doc.querySelector('[data-header-root]');
    if (updated) {
      headerContainer.innerHTML = updated.innerHTML;
    }
  }

  async refreshCartDrawer() {
    const drawerContainer = document.querySelector('[data-cart-drawer-root]');
    if (!drawerContainer) return;

    const response = await fetch(`${window.location.origin}${window.location.pathname}?section_id=cart-drawer`, { cache: 'no-store' });
    if (!response.ok) return;
    const html = await response.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const updated = doc.querySelector('[data-cart-drawer-root]');
    if (updated) {
      drawerContainer.innerHTML = updated.innerHTML;
    }
  }

  bindProductGallery() {
    document.querySelectorAll('[data-gallery-thumb]').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const gallery = thumb.closest('[data-product-gallery]');
        if (!gallery) return;

        const targetId = thumb.dataset.galleryThumb;
        gallery.querySelectorAll('[data-gallery-thumb]').forEach((item) => item.classList.remove('is-active'));
        gallery.querySelectorAll('[data-gallery-slide]').forEach((slide) => {
          slide.classList.toggle('is-active', slide.dataset.gallerySlide === targetId);
        });
        thumb.classList.add('is-active');
        const target = gallery.querySelector(`[data-gallery-slide="${targetId}"]`);
        if (target && window.matchMedia('(max-width: 989px)').matches) {
          target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
    });
  }

  bindQuantityInputs() {
    document.querySelectorAll('[data-quantity-button]').forEach((button) => {
      button.addEventListener('click', () => {
        const wrapper = button.closest('[data-quantity-wrapper]');
        if (!wrapper) return;
        const input = wrapper.querySelector('input');
        const current = Number(input.value) || 1;
        const direction = button.dataset.quantityButton;
        const nextValue = direction === 'increase' ? current + 1 : Math.max(1, current - 1);
        input.value = nextValue;
      });
    });
  }

  bindCollectionControls() {
    document.querySelectorAll('[data-sort-select]').forEach((select) => {
      select.addEventListener('change', () => select.form?.submit());
    });

    document.querySelectorAll('[data-facet-dropdown] > summary').forEach((summary) => {
      summary.addEventListener('click', () => {
        const current = summary.parentElement;
        document.querySelectorAll('[data-facet-dropdown][open]').forEach((dropdown) => {
          if (dropdown !== current) dropdown.removeAttribute('open');
        });
      });
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('[data-facet-dropdown]')) {
        this.closeFacetDropdowns();
      }
    });
  }

  closeFacetDropdowns() {
    document.querySelectorAll('[data-facet-dropdown][open]').forEach((dropdown) => dropdown.removeAttribute('open'));
  }

  bindVariantSelectors() {
    document.querySelectorAll('[data-variant-select]').forEach((select) => {
      select.addEventListener('change', () => {
        const option = select.options[select.selectedIndex];
        const productDetails = select.closest('[data-product-details]');
        if (!productDetails || !option) return;

        const price = productDetails.querySelector('[data-product-price]');
        const submitButton = productDetails.querySelector('[data-product-submit]');
        const mobilePrice = document.querySelector('[data-mobile-product-price]');
        const mobileButton = document.querySelector('[data-mobile-product-submit]');
        const available = option.dataset.available === 'true';

        if (price) {
          price.innerHTML = option.dataset.comparePrice
            ? `<span class="price__sale">${option.dataset.price}</span><span class="price__compare">${option.dataset.comparePrice}</span>`
            : `<span class="price__regular">${option.dataset.price}</span>`;
        }
        if (mobilePrice) mobilePrice.textContent = option.dataset.price;

        [submitButton, mobileButton].forEach((button) => {
          if (!button) return;
          button.disabled = !available;
          button.textContent = available ? window.theme.strings.addToCart : window.theme.strings.soldOut;
        });

        if (option.dataset.mediaId) {
          productDetails.closest('.product-page')?.querySelector(`[data-gallery-thumb="${option.dataset.mediaId}"]`)?.click();
        }
      });
    });
  }

  bindProductMobileBar() {
    const mobileButton = document.querySelector('[data-mobile-product-submit]');
    const productForm = document.querySelector('[data-product-form]');
    if (!mobileButton || !productForm) return;

    mobileButton.addEventListener('click', () => {
      if (typeof productForm.requestSubmit === 'function') {
        productForm.requestSubmit();
      } else {
        productForm.querySelector('[type="submit"]')?.click();
      }
    });
  }

  announce(message, isError = false) {
    const toast = document.querySelector('[data-theme-toast]');
    if (!toast) return;

    window.clearTimeout(this.toastTimeout);
    toast.textContent = message;
    toast.classList.toggle('is-error', isError);
    toast.classList.add('is-visible');
    this.toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new LuxuryTheme();
});
