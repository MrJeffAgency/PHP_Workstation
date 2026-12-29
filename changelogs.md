# Changelog

## 1.1.9

- Require Acode version code 1034 or newer for the preview/native-function security boundary.
- Require a MariaDB root password; bootstrap with TCP disabled, set `root@localhost`, remove all other root-host accounts, then start only authenticated loopback TCP with an explicit OS user.
- Add the MIT `LICENSE` and link the public source repository in the plugin manifest.
- Document that the database password is stored unencrypted in Acode settings and explain how to delete the plugin's runtime data and clear the saved password.
