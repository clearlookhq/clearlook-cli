# clearlook-cli

Sends a build's crash symbol files to [Clearlook](https://clearlook.dev), so crashes read as your code.

```
npx clearlook-cli symbols upload --kind proguard --app com.shop --version 2.3.0 --build 230 mapping.txt
npx clearlook-cli symbols upload --kind dsym --app com.shop --version 2.3.0 --build 230 App.dSYM.zip
npx clearlook-cli symbols upload --kind sourcemap --bundle index.android.bundle --app com.shop --version 2.3.0 index.android.bundle.map
```

The upload token comes from `CLEARLOOK_UPLOAD_TOKEN` (make it on the App page, under Setup). Without
one, it says so and exits cleanly, so it never breaks a build.

MIT licensed.
