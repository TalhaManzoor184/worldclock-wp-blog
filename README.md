# word-timezone.com blog

Posts are Markdown files in `posts/`. GitHub Actions sends them to WordPress, one per run, with a featured image.

## Setup (once)

1. **Find your WordPress address.** It is the address before `/wp-admin`, for example `https://word-timezone.com/wp`. Opening `<address>/wp-json/` in a browser should show JSON.
2. **Create a password for the bot.** WordPress > Users > Profile > Application Passwords. Use an Editor or Administrator account.
3. **Add three values** in this repo: Settings > Secrets and variables > Actions.

   | Tab | Name | Value |
   | --- | --- | --- |
   | Variables | `WP_URL` | the address from step 1, with no slash at the end |
   | Secrets | `WP_USER` | your WordPress username |
   | Secrets | `WP_APP_PASSWORD` | the password from step 2 |

4. **Test it.** Actions > Send post to WordPress > Run workflow > `check`. Then run it again with `send`.

If the check says 401, add this as the first line of `.htaccess` in the WordPress folder:

```apache
SetEnvIf Authorization "(.*)" HTTP_AUTHORIZATION=$1
```

## Drafts or live posts

Posts arrive as **drafts**. To publish them straight away, add a variable `POST_STATUS` with the value `publish`.

## Yoast or Rank Math

Upload `wordpress/wtz-autoblog-seo.php` to `wp-content/mu-plugins/` to fill in the meta description and focus keyword.

## Commands

```bash
npm ci
npm run validate   # check every post
npm run preview    # build HTML and images in out/
npm run facts -- changes 2027 America/New_York Europe/London
```
