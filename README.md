# Firebase Studio Next.js Project (Aniex)

This is a Next.js application built with Firebase Studio. It's configured for deployment on **Cloudflare Pages** for the best performance and Next.js support. Your database will continue to run on Firebase.

## Deploying to Cloudflare Pages

The recommended way to deploy this application is with [Cloudflare Pages](https://pages.cloudflare.com/).

1.  **Push to GitHub**: Create a repository on GitHub and push the code to it. This is how Cloudflare will access your code.

2.  **Create a Cloudflare Pages Project**:
    *   Log in to your Cloudflare dashboard.
    *   Go to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
    *   Select your new GitHub repository.

3.  **Configure Build Settings**:
    *   **Framework preset**: Select `Next.js`. Cloudflare will automatically apply the correct settings.
    *   **Environment variables**: This is the most important step. Add the following environment variables. This keeps your secrets secure.
        *   `CLERK_SECRET_KEY`: Your secret key from your Clerk application.
        *   `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Your publishable key from your Clerk application.
        *   `NEXT_PUBLIC_CLERK_SIGN_IN_URL`: `/sign-in`
        *   `NEXT_PUBLIC_CLERK_SIGN_UP_URL`: `/sign-up`
        *   `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`: `/`
        *   `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`: `/`
        *   `GEMINI_API_KEY`: Your Google Gemini API Key that you add/manage from the Admin panel in the app.

4.  **Save and Deploy**: Click the "Save and Deploy" button. Cloudflare will handle the rest, building and deploying your site to its global network.

Your application will be deployed globally on Cloudflare's Edge Network, and you can continue to use your Firebase project as the database.