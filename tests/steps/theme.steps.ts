import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { openSignInPage } from "./support/accounts";

const { Given, When, Then } = createBdd();

When("I switch to light mode", async ({ page }) => {
  await page.getByRole("button", { name: "Color theme: system" }).click();
  await page.getByRole("option", { name: "Light" }).click();
});

When("I switch to dark mode", async ({ page }) => {
  await page.getByRole("button", { name: "Color theme: system" }).click();
  await page.getByRole("option", { name: "Dark" }).click();
});

Given("my saved theme preference is dark", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("zero-to-fullstack-theme", "dark");
    const browserWindow = window as Window & {
      __themeAppliedBeforeHydration?: boolean;
      __themeFlashedLight?: boolean;
    };
    browserWindow.__themeAppliedBeforeHydration = false;
    browserWindow.__themeFlashedLight = false;

    const recordTheme = () => {
      const root = document.documentElement;
      const isDark = root.classList.contains("dark");
      if (isDark && root.dataset.appHydrated !== "true") {
        browserWindow.__themeAppliedBeforeHydration = true;
      }
      if (browserWindow.__themeAppliedBeforeHydration && !isDark) {
        browserWindow.__themeFlashedLight = true;
      }
    };

    new MutationObserver(recordTheme).observe(document, {
      attributes: true,
      attributeFilter: ["class"],
      childList: true,
      subtree: true,
    });
  });
});

When("I open the sign-in page", async ({ page }) => {
  await openSignInPage(page);
});

Then("the light theme is applied", async ({ page }) => {
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
});

Then("the dark theme is applied", async ({ page }) => {
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
});

Then("the saved theme was applied before hydration without a flash", async ({ page }) => {
  const themeState = await page.evaluate(() => {
    const browserWindow = window as Window & {
      __themeAppliedBeforeHydration?: boolean;
      __themeFlashedLight?: boolean;
    };
    return {
      appliedBeforeHydration: browserWindow.__themeAppliedBeforeHydration,
      flashedLight: browserWindow.__themeFlashedLight,
    };
  });

  expect(themeState.appliedBeforeHydration).toBe(true);
  expect(themeState.flashedLight).toBe(false);
});
