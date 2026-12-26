import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  createAccount,
  createSignedInAccount,
  openSignInPage,
  signIn,
  signOut,
} from "./support/accounts";

const { Given, When, Then } = createBdd();

Given("I am on the sign-in page", async ({ page }) => {
  await openSignInPage(page);
});

Given("I have an account", async ({ page }) => {
  await createSignedInAccount(page);
  await signOut(page);
});

Given("I am signed in", async ({ page }) => {
  await createSignedInAccount(page);
});

When("I create an account", async ({ page }) => {
  await createAccount(page);
});

When("I sign in", async ({ page }) => {
  await signIn(page);
});

When("I sign out", async ({ page }) => {
  await signOut(page);
});

Then("I see my task list", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "My Tasks" })).toBeVisible();
});

Then("I see the sign-in page", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
});
