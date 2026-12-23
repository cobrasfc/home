# 22 Redesign the news page around the Facebook feed

**After:** 07, 08

## Why
The club posts its news on Facebook and wants the news page to stay as that feed. Today the page can look empty: if the feed is slow, or blocked by a browser's privacy settings, visitors see a blank space.

## Do
- Page band "Club news". Subline "Straight from our Facebook page."
- Keep the Facebook feed as the main content. Fit it to the screen at 375px, and up to Facebook's 500px limit on wider screens.
- Hold its space while it loads, with "Loading posts from Facebook".
- If it hasn't appeared after a few seconds, or JavaScript is off, show: "Can't see our posts? Your browser may be blocking Facebook." and a button, "Open our Facebook page".
- Beside it on wide screens, below it on phones: subscribe by email, and registration, using the phases from job 02.
- Load Facebook's script on this page only.
- Check the version of Facebook's script and update it if it's out of date.

## Leave alone
Don't add articles, a blog or a content folder.

## Done when
- With Facebook blocked, the page shows the message and button, not a gap.
- The page doesn't jump when the feed appears.
- No other page requests anything from Facebook.
