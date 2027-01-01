# word-timezone.com blog

Posts are Markdown files in `posts/`. GitHub Actions sends them to WordPress, one per run, with a featured image.

## Setup (once)

1. **Create a password for the bot.** WordPress > Users > Profile > Application Passwords. Use an Editor or Administrator account.
2. **Add two secrets** in this repo: Settings > Secrets and variables > Actions > Secrets tab > New repository secret.

   | Name | Value |
   | --- | --- |
   | `WP_USER` | your WordPress username |
   | `WP_APP_PASSWORD` | the password from step 1 |

3. **Test it.** Actions > Send post to WordPress > Run workflow > `check`. Then run it again with `send`.

The WordPress address (`https://word-timezone.com/worldtimezone`) is set in `.github/workflows/publish.yml`.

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
