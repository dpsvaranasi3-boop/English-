/* Headless smoke test: boots the game, walks through menus, answers questions. */
import { chromium as pw } from 'playwright-core';
import chromium from '@sparticuz/chromium';
import { mkdirSync } from 'node:fs';

// AL2023 shared libraries (libnspr4, libnss3, …) extracted to /tmp/al2023/lib
process.env.LD_LIBRARY_PATH = ['/tmp/al2023/lib', process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
process.env.FONTCONFIG_PATH ??= '/tmp/fonts';
process.env.HOME ??= '/tmp';

const OUT = new URL('./screenshots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const errors = [];
const logs = [];

const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  headless: true,
});

const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
page.on('console', (msg) => {
  const t = msg.type();
  const text = msg.text();
  logs.push(`[${t}] ${text}`);
  if (t === 'error') errors.push(text);
});
page.on('pageerror', (err) => errors.push(`PAGEERROR: ${err.message}\n${err.stack ?? ''}`));

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log(`shot: ${name}`);
};

/** Advance one step of the quiz depending on the current DOM state. */
async function quizStep() {
  const finish = await page.locator('button:has-text("Finish")').count();
  if (finish > 0) {
    await page.locator('button:has-text("Finish")').first().click();
    return 'finished';
  }
  const next = await page.locator('button:has-text("Next")').count();
  if (next > 0) {
    await page.locator('button:has-text("Next")').first().click();
    return 'next';
  }
  const opts = page.locator('.glass button:enabled');
  const count = await opts.count();
  if (count > 0) {
    await opts.first().click();
    return 'answered';
  }
  await page.waitForTimeout(300);
  return 'idle';
}

try {
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });

  await page.waitForTimeout(1200);
  await shot('01-loading');
  await page.waitForSelector('text=Main Menu', { timeout: 20000 });
  await page.waitForTimeout(2500);
  await shot('02-menu');

  // Start game → difficulty
  await page.click('button:has-text("START GAME")');
  await page.waitForTimeout(1200);
  await shot('03-difficulty');

  // Choose MEDIUM
  await page.click('button:has-text("Play MEDIUM")');
  await page.waitForTimeout(2500);
  await shot('04-playing');

  // Answer first question
  await quizStep();
  await page.waitForTimeout(700);
  await shot('05-revealed');

  // Advance a few questions
  for (let i = 0; i < 6; i++) {
    await quizStep();
    await page.waitForTimeout(450);
  }
  await shot('06-mid-round');

  // Pause menu
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  await shot('07-paused');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // Play out the whole round (answers auto-advance too, so just keep stepping)
  let finished = false;
  for (let i = 0; i < 400 && !finished; i++) {
    const r = await quizStep();
    if (r === 'finished') finished = true;
    if (i % 4 === 0) await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1500);
  await shot('08-results');
  if (!finished) errors.push('ROUND DID NOT REACH RESULTS');

  // Review mistakes
  const reviewBtn = page.locator('button:has-text("Review Mistakes")');
  if (await reviewBtn.count()) {
    await reviewBtn.first().click();
    await page.waitForTimeout(900);
    await shot('09-review');
    await page.click('button:has-text("Back to Results")');
    await page.waitForTimeout(500);
  } else {
    errors.push('Review button missing on results');
  }

  // Main menu → settings
  const menuBtn = page.locator('button:has-text("Main Menu")');
  if (await menuBtn.count()) {
    await menuBtn.first().click();
    await page.waitForTimeout(900);
    await page.click('button:has-text("SETTINGS")');
    await page.waitForTimeout(800);
    await shot('10-settings');
    await page.click('button:has-text("Save & Back")');
    await page.waitForTimeout(600);
  } else {
    errors.push('Main Menu button missing on results');
  }

  // Progress screen
  const progBtn = page.locator('button:has-text("MY PROGRESS")');
  if (await progBtn.count()) {
    await progBtn.first().click();
    await page.waitForTimeout(800);
    await shot('11-progress');
    await page.click('button:has-text("Back to Menu")');
    await page.waitForTimeout(500);
  } else {
    errors.push('My Progress button missing on menu');
  }

  // Chapter-wise practice screen
  const chBtn = page.locator('button:has-text("CHAPTER-WISE PRACTICE")');
  if (await chBtn.count()) {
    await chBtn.first().click();
    await page.waitForTimeout(900);
    await shot('12-chapters');
    // launch a chapter round
    const chapterBtn = page.locator('button:has-text("A Letter to God")');
    if (await chapterBtn.count()) {
      await chapterBtn.first().click();
      await page.waitForTimeout(2000);
      await shot('13-chapter-round');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      await page.click('button:has-text("Quit to Main Menu")');
      await page.waitForTimeout(600);
    }
  }
} catch (e) {
  errors.push(`TEST FATAL: ${e.message}`);
  await shot('99-failure').catch(() => {});
}

console.log('\n===== CONSOLE ERRORS =====');
console.log(errors.length ? errors.join('\n---\n') : '(none)');
console.log('\n===== LAST LOGS =====');
console.log(logs.slice(-20).join('\n'));

await browser.close();
process.exit(errors.length ? 1 : 0);
