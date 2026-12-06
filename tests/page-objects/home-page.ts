import { Page } from '@playwright/test';

/**
 * Page object for the home page.
 */
export class HomePage {
  constructor(public page: Page) {}

  get workList() {
    return this.page.locator('[data-work-list]');
  }

  get bio() {
    return this.page.locator('[data-home-bio]');
  }

  get contactLinks() {
    return this.page.locator('[data-contact-links]');
  }

  /** Get the list of project rows */
  get projectRows() {
    return this.workList.locator('.list .row');
  }

  /** Get clickable project rows (excludes "coming soon" rows) */
  get clickableRows() {
    return this.workList.locator('.list > a.row');
  }

  /** Get "coming soon" rows */
  get comingSoonBadges() {
    return this.workList.locator('.row--disabled');
  }

  /** Click the "back" button on a case study page */
  async clickBackButton() {
    await this.page.locator('.cs-back').click();
  }

  /** Waits for the home page to be ready (work list populated). */
  async waitForLoaded() {
    await this.workList.waitFor({ state: 'attached' });
  }

  /** Returns the number of project rows rendered in the work list. */
  async getRowCount() {
    return (await this.projectRows.count()).toString();
  }

  /** Returns the titles of all project rows (including coming-soon). */
  async getAllRowTitles() {
    return this.workList.locator('.list .row-title > span:last-child').allTextContents();
  }

  /** Returns the titles of clickable project rows only. */
  async getClickableRowTitles() {
    return this.workList.locator('.list > a.row .row-title > span:last-child').allTextContents();
  }
}
