const fs = require('node:fs/promises');
const path = require('node:path');
const { withFinalizedMod } = require('@expo/config-plugins');

// Keep the owner's bitmap untouched. Android composes its safe area natively.
module.exports = function withCreciendoLauncher(config) {
  return withFinalizedMod(config, ['android', async (mod) => {
    const res = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res');
    await fs.mkdir(path.join(res, 'drawable'), { recursive: true });
    await fs.writeFile(path.join(res, 'drawable/creciendo_launcher_foreground.xml'),
      '<?xml version="1.0" encoding="utf-8"?>\n' +
      '<inset xmlns:android="http://schemas.android.com/apk/res/android" android:inset="31dp" android:drawable="@mipmap/ic_launcher_foreground" />\n');
    const adaptive = '<?xml version="1.0" encoding="utf-8"?>\n' +
      '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n' +
      '  <background android:drawable="@color/iconBackground"/>\n' +
      '  <foreground android:drawable="@drawable/creciendo_launcher_foreground"/>\n' +
      '  <monochrome android:drawable="@drawable/creciendo_launcher_foreground"/>\n' +
      '</adaptive-icon>\n';
    const folder = path.join(res, 'mipmap-anydpi-v26');
    await fs.mkdir(folder, { recursive: true });
    await Promise.all(['ic_launcher.xml', 'ic_launcher_round.xml'].map((name) => fs.writeFile(path.join(folder, name), adaptive)));
    return mod;
  }]);
};
