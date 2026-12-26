import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  createAccount,
  createSignedInAccount,
  openSignInPage,
  rememberAccount,
  signIn,
  signOut,
} from "./support/accounts";

const { Given, When, Then } = createBdd();

async function addTask(page: import("@playwright/test").Page, title: string) {
  await page.getByRole("textbox", { name: "What needs to be done?" }).fill(title);
  await page.getByRole("button", { name: "+ Add" }).click();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
}

async function markTaskDone(page: import("@playwright/test").Page, title: string) {
  await page.getByRole("checkbox", { name: `Mark as done: ${title}` }).click();
  await expect(page.getByRole("checkbox", { name: `Mark as active: ${title}` })).toBeChecked();
}

Given("I have an empty task list", async ({ page }) => {
  await createSignedInAccount(page);
});

Given(/^I have an active task "([^"]+)"$/, async ({ page }, title: string) => {
  await createSignedInAccount(page);
  await addTask(page, title);
});

Given(/^I have a completed task "([^"]+)"$/, async ({ page }, title: string) => {
  await createSignedInAccount(page);
  await addTask(page, title);
  await markTaskDone(page, title);
});

Given(/^I have a task "([^"]+)"$/, async ({ page }, title: string) => {
  await createSignedInAccount(page);
  await addTask(page, title);
});

Given("I have active and completed tasks", async ({ page }) => {
  await createSignedInAccount(page);
  await addTask(page, "Plan the release");
  await addTask(page, "Send the update");
  await markTaskDone(page, "Plan the release");
});

Given("Alice and Bob each have their own task", async ({ page }) => {
  await openSignInPage(page);
  const alice = await createAccount(page, "Alice");
  await addTask(page, "Alice's task");

  await signOut(page);
  await createAccount(page, "Bob");
  await addTask(page, "Bob's task");
  await signOut(page);
  rememberAccount(page, alice);
});

When("Alice signs in", async ({ page }) => {
  await signIn(page);
});

When(/^I add "([^"]+)"$/, async ({ page }, title: string) => {
  await addTask(page, title);
});

When(/^I mark "([^"]+)" as done$/, async ({ page }, title: string) => {
  await markTaskDone(page, title);
});

When(/^I mark "([^"]+)" as active$/, async ({ page }, title: string) => {
  await page.getByRole("checkbox", { name: `Mark as active: ${title}` }).click();
  await expect(page.getByRole("checkbox", { name: `Mark as done: ${title}` })).not.toBeChecked();
});

When(/^I remove "([^"]+)"$/, async ({ page }, title: string) => {
  await page.getByRole("button", { name: `Remove ${title}` }).click();
});

When("I show active tasks", async ({ page }) => {
  await page
    .getByRole("group", { name: "Filter tasks" })
    .getByRole("button", { name: "Active" })
    .click();
});

When("I show completed tasks", async ({ page }) => {
  await page
    .getByRole("group", { name: "Filter tasks" })
    .getByRole("button", { name: "Done" })
    .click();
});

Then(/^I see "([^"]+)"$/, async ({ page }, title: string) => {
  await expect(page.getByText(title, { exact: true })).toBeVisible();
});

Then(/^I don't see "([^"]+)"$/, async ({ page }, title: string) => {
  await expect(page.getByText(title, { exact: true })).toHaveCount(0);
});

Then(/^"([^"]+)" is marked done$/, async ({ page }, title: string) => {
  await expect(page.getByRole("checkbox", { name: `Mark as active: ${title}` })).toBeChecked();
});

Then(/^"([^"]+)" is active$/, async ({ page }, title: string) => {
  await expect(page.getByRole("checkbox", { name: `Mark as done: ${title}` })).not.toBeChecked();
});

Then(/^I see "([^"]+)" but not "([^"]+)"$/, async ({ page }, visible: string, hidden: string) => {
  await expect(page.getByText(visible, { exact: true })).toBeVisible();
  await expect(page.getByText(hidden, { exact: true })).toHaveCount(0);
});
