# Easy Not Interested for X / Twitter

A Chrome extension that adds a one-click **"Not Interested"** button to every tweet. No more opening the three-dot menu — just click and move on.

## Features

- Injects a button into every tweet's action bar (next to bookmark)
- Automatically opens the caret menu and clicks "Not interested"
- Choose from 4 icon styles via the extension popup
- Matches Twitter's native look using their own CSS classes
- Zero dependencies, no remote code, no data collection

## Install

### Chrome Web Store
https://chromewebstore.google.com/detail/easy-not-interested-for-x/omljnfbacgcbobeelhbobcndeanojfje

### Manual / Developer
1. Clone this repo
2. Open `chrome://extensions` → enable **Developer mode**
3. Click **Load unpacked** → select this folder
4. Browse X/Twitter and click the face icon on any tweet

## Icon Generation

The toolbar icons are generated with pure Python (no dependencies):

```
python generate-icons.py
```

This creates 16/32/48/128px PNGs in the `icons/` folder.

## License

[MIT](LICENSE)
