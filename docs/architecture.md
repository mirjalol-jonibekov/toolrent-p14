# TOOLRENT architecture

Static frontend is published from `site/`. Netlify Functions are deployed from `netlify/functions/`, outside the public directory. Admin credentials are read from `private/users.txt`, which is explicitly included in the serverless function bundle. Admin sessions and customer orders are persisted in separate Netlify Blobs stores.
