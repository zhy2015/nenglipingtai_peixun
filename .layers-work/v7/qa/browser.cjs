const { chromium } = require('playwright-core');

function launchBrowser() {
  const executablePath = process.env.QA_CHROMIUM_EXECUTABLE;
  const channel = process.env.QA_CHROME_CHANNEL;
  if (executablePath && channel) {
    throw new Error('Specify either QA_CHROMIUM_EXECUTABLE or QA_CHROME_CHANNEL.');
  }
  return chromium.launch({ executablePath, channel, headless: true });
}

module.exports = { launchBrowser };
