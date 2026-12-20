import { Builder, Browser, By, WebDriver, until } from "selenium-webdriver";
import { beforeEach, afterEach, test, expect } from "@jest/globals";

let driver: WebDriver;

beforeEach(async () => {
  driver = await new Builder().forBrowser(Browser.CHROME).build();
});

afterEach(async () => {
  await driver.quit();
});

test("successfull adding to shopping cart", async () => {
  await driver.get("https://www.saucedemo.com/");
  await driver.findElement(By.id("user-name")).sendKeys("standard_user");
  await driver.findElement(By.id("password")).sendKeys("secret_sauce");
  await driver.findElement(By.id("login-button")).click();
  await driver.wait(until.urlContains("inventory.html"), 5000);
  const currentURL = await driver.getCurrentUrl();
  expect(currentURL).toContain("inventory.html");
  const title = await driver
    .findElement(By.css('[data-test="title"]'))
    .getText();
  expect(title).toBe("Products");
  const productCard = await driver.wait(
    until.elementLocated(
      By.xpath(
        "//div[@data-test='inventory-item'][.//div[text()='Sauce Labs Backpack']]",
      ),
    ),
    5000,
  );
  const addButton = await productCard.findElement(
    By.css('button[data-test^="add-to-cart"]'),
  );
  await addButton.click();
  const removeButton = await driver.wait(
    until.elementLocated(
      By.xpath(
        "//div[@data-test='inventory-item'][.//div[text()='Sauce Labs Backpack']]//button[text()='Remove']",
      ),
    ),
    5000,
  );
  await driver.wait(until.elementIsVisible(removeButton), 5000);
  expect(await removeButton.getText()).toBe("Remove");
  const cartBadge = await driver.wait(
    until.elementLocated(By.css(".shopping_cart_badge")),
    5000,
  );
  await driver.wait(until.elementIsVisible(cartBadge), 5000);
  expect(await cartBadge.getText()).toBe("1");
});

test("Removing product from product card", async () => {
  await driver.get("https://www.saucedemo.com/");
  await driver.findElement(By.id("user-name")).sendKeys("standard_user");
  await driver.findElement(By.id("password")).sendKeys("secret_sauce");
  await driver.findElement(By.id("login-button")).click();
  await driver.wait(until.urlContains("inventory.html"), 5000);
  const currentURL = await driver.getCurrentUrl();
  expect(currentURL).toContain("inventory.html");
  const title = await driver
    .findElement(By.css('[data-test="title"]'))
    .getText();
  expect(title).toBe("Products");
  const productCard = await driver.wait(
    until.elementLocated(
      By.xpath(
        "//div[@data-test='inventory-item'][.//div[text()='Sauce Labs Backpack']]",
      ),
    ),
    5000,
  );
  const addButton = await driver.wait(
    until.elementLocated(By.css('button[data-test^="add-to-cart"]')),
    5000,
  );
  await driver.wait(until.elementIsVisible(addButton), 5000);
  await addButton.click();
  const removeButton = await driver.wait(
    until.elementLocated(
      By.xpath(
        "//div[@data-test='inventory-item'][.//div[text()='Sauce Labs Backpack']]//button[text()='Remove']",
      ),
    ),
    5000,
  );
  await driver.wait(until.elementIsVisible(removeButton), 5000);
  expect(await removeButton.getText()).toBe("Remove");
  const cartBadge = await driver.wait(
    until.elementLocated(By.css(".shopping_cart_badge")),
    5000,
  );
  await driver.wait(until.elementIsVisible(cartBadge), 5000);
  expect(await cartBadge.getText()).toBe("1");
  const shoppingCart = await driver.wait(
    until.elementLocated(By.css(".shopping_cart_link")),
    5000,
  );
  await shoppingCart.click();
  const shoppingCartURL = await driver.getCurrentUrl();
  expect(shoppingCartURL).toContain("/cart.html");
  const removeButtonFromShoppingCart = await driver.wait(
    until.elementLocated(By.id("remove-sauce-labs-backpack")),
    5000,
  );
  await removeButtonFromShoppingCart.click();
  const cartItems = await driver.findElements(By.className("cart_item"));
  expect(cartItems.length).toBe(0);

  const badges = await driver.findElements(By.className("shopping_cart_badge"));
  expect(badges.length).toBe(0);
}, 30000);

test("get an error for locked user", async () => {
  await driver.get("https://www.saucedemo.com/");
  await driver.findElement(By.id("user-name")).sendKeys("locked_out_user");
  await driver.findElement(By.id("password")).sendKeys("secret_sauce");
  await driver.findElement(By.id("login-button")).click();
  const errorMessage = await driver.wait(
    until.elementLocated(By.css("h3")),
    5000,
  );
  await driver.wait(until.elementIsVisible(errorMessage), 5000);

  expect(await errorMessage.getText()).toBe(
    "Epic sadface: Sorry, this user has been locked out.",
  );
});
