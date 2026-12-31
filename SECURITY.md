# Security policy

## Supported versions

Only the version tagged `latest` on npm receives security fixes. A release candidate (`-rc`) is replaced by the next one.

## Report a vulnerability

Please do not open a public issue. Report it privately through the **Security** tab of this repository, under **Report a vulnerability**. Include the version, the steps to reproduce it and what an attacker gains.

After a fix is published, the vulnerable version is removed from npm or marked as deprecated, and an advisory names the version that fixes it.

## What your app has to do

These components run in the browser, where a user can change anything.

- Check every value again on the server. `accept` and `maxSize` of FileUpload, and `min`, `max` and `required` of the fields, only help the user.
- Check login and roles on the server for every request of ServerDataTable. A hidden column or button does not protect data.
- Do not pass an address written by a user to `href` before checking that it starts with `https://` or `/`.
- Do not build the `children` of Code from HTML written by a user. They are shown as they are.
