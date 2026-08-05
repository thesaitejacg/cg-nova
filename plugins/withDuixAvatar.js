const { withSettingsGradle } = require('@expo/config-plugins');

const marker = '// DUIX local SDK';
const snippet = `${marker}\ninclude ':duix-sdk'\nproject(':duix-sdk').projectDir = new File(rootDir, '../modules/duix-avatar/android/duix-sdk')`;

module.exports = function withDuixAvatar(config) {
  return withSettingsGradle(config, (config) => {
    if (!config.modResults.contents.includes(marker)) {
      config.modResults.contents += `\n${snippet}\n`;
    }
    return config;
  });
};
