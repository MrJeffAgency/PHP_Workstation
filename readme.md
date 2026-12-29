# PHP Workstation for Acode

PHP Workstation is a local development sidebar for PHP in Acode. It provides a PHP development server, an in-panel preview, MariaDB, Adminer, PHP checks, snippets, and an optional Prettier PHP formatter. PHP and MariaDB run in Acode's separate Alpine terminal environment; install the required packages there before using those features.

## Compatibility and security

This release requires Acode version code **1034 or newer** (`minVersionCode: 1034`). Acode versions 1029–1033 are deliberately excluded because older preview/native-function and `window.open` behavior can compromise the intended isolation or replace the app view.

The development server, MariaDB, and Adminer bind to loopback only. MariaDB startup uses an explicit OS user. On first start, it initializes the configured root password while TCP networking is disabled, removes any MariaDB `root` accounts other than `root@localhost`, then restarts with authenticated TCP enabled only on `127.0.0.1`. The plugin does not leave a passwordless root account available to Adminer.

**The database password is stored unencrypted in Acode's settings data under this plugin's settings key.** The plugin does not encrypt it. Anyone who can access the device or Acode's private app data may be able to read it. Use a unique password that you do not reuse elsewhere, and do not treat the local database as suitable for sensitive or production data.

Adminer is downloaded only when opened, from the fixed official Adminer 6.3.4 English release URL. Its SHA-256 is checked against the official release digest before the file is installed or served.

## Setup and use

Install PHP, MariaDB, the MariaDB client, and any optional tools from Acode's Alpine terminal. Package names can vary by Alpine release. In Acode, open the PHP Workstation sidebar panel, enter a non-empty database root password in the panel's **Settings** form, and save it before selecting **Start database**. Choose a PHP document root, then start the PHP server and use the preview. Start MariaDB before opening Adminer.

The Acode Store detail page is for plugin information. To change runtime settings, open the PHP Workstation panel's gear or use Acode → Settings → Plugins → Installed → PHP Workstation → Settings. The password is only available in the panel's masked password field, not as a plain-text prompt in Acode's plugin settings list.

## Delete PHP Workstation data

First stop the PHP server, MariaDB, Adminer, and any other running services. Back up any database you want to keep; the following command permanently deletes the local MariaDB databases and the downloaded Adminer file from the Alpine terminal environment:

```sh
rm -rf "$HOME/.php-workstation"
```

To erase the saved database password, open the PHP Workstation panel's **Settings**, clear the password field, and press **Save settings** before uninstalling the plugin. Acode stores plugin settings separately from the Alpine runtime directory and does not automatically remove this plugin-specific settings key when the plugin is uninstalled. Uninstalling alone therefore does not erase the password or the database files. Clearing Acode's entire app storage would also remove other Acode data and is not required for the steps above.

## License and source

PHP Workstation is distributed under the MIT License. The source repository is [MrJeffAgency/PHP_Workstation](https://github.com/MrJeffAgency/PHP_Workstation); the package includes the `LICENSE` file.
