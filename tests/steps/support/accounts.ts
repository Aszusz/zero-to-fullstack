import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";

export type Account = {
  name: string;
  email: string;
  password: string;
};

const accounts = new WeakMap<Page, Account>();

export async function openSignInPage(page: Page) {
  await page.goto("/login");
  await page.waitForFunction(() => document.documentElement.dataset.appHydrated === "true");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
}

export async function createAccount(page: Page, name = "Taylor Reader") {
  const account = {
    name,
    email: `bdd-${randomUUID()}@example.test`,
    password: "StoryDriven123!",
  };
  accounts.set(page, account);

  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Name").fill(account.name);
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "My Tasks" })).toBeVisible();
  return account;
}

export async function createSignedInAccount(page: Page) {
  await openSignInPage(page);
  return createAccount(page);
}

export function rememberAccount(page: Page, account: Account) {
  accounts.set(page, account);
}

function getAccount(page: Page) {
  const account = accounts.get(page);
  if (!account) throw new Error("This scenario needs an account.");
  return account;
}

export async function signOut(page: Page) {
  const account = getAccount(page);
  await page.getByRole("button", { name: `Open account menu for ${account.name}` }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
}

export async function signIn(page: Page) {
  const account = getAccount(page);
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "My Tasks" })).toBeVisible();
}
