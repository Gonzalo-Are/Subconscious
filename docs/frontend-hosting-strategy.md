# Why Cloudflare Pages?

## Justification
There are many reasons to host our Expo Web frontend on **Cloudflare Pages**. Since our backend already lives on the Cloudflare platform (Workers, D1, R2), this feels like the natural choice.

Our API is already running on Cloudflare Workers. Adding the frontend to the same platform keeps things simple and straightforward.

Since we're exporting a static site from Expo, we want those files to be as close to the user as possible. Cloudflare is essentially a massive global CDN. When we deploy, our code is pushed to data centers hundreds of cities. Users get the site served from a server near them, not from a single region halfway across the world.

Cloudflare includes a couple of useful features which would help speed up our development:
- **Git Integration**: We connect the repo, and every time we push to `dev`, it builds and deploys.
- **Preview URLs**: Every Pull Request gets its own unique URL. We can click around and test changes in a live environment before merging, which makes code reviews much safer.

Additionally, bandwidth on Cloudflare Pages is free. This is a significant advantage over platforms like AWS or Vercel. We get unlimited requests and bandwidth on the free tier, which is perfect for our current stage.

If we ever need to add server-side rendering or a specific backend layer, Cloudflare supports "Pages Functions." These run on the exact same platform as our existing Workers, so we can share code and logic easily between the API and the frontend if needed.
