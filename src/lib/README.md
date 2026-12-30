# Portfolio content

The admin panel and the public pages use the same collections in `content-schema.mjs`. The panel reads straight from PostgreSQL. The public pages cache those reads until the entry changes or the cache expires

Each entry has a version so if I open the same project in two tabs and save one, the other one can't silently overwrite it
