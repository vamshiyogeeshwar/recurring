const fs = require("fs-extra");
const path = require("path");

const defaultFile = path.join(process.cwd(), "src/data/defaultReceiver.json");

async function getDefaultReceiver() {
  try {
    const data = await fs.readJson(defaultFile);
    return data.receiver || null;
  } catch (err) {
    return null;
  }
}

async function setDefaultReceiver(address) {
  await fs.writeJson(defaultFile, { receiver: address }, { spaces: 2 });
}

module.exports = {
  getDefaultReceiver,
  setDefaultReceiver,
};
