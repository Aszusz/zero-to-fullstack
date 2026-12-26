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
