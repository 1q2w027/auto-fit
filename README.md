# Auto Fit

A Chrome extension that fits images, tables and videos that overflow the page.
It was built for bulletin-board posts, common on Korean university and organization sites, that drop in a huge poster with no size set.
It does not change your zoom level; only the overflowing elements shrink.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the repository folder.
4. Reload any tabs that were already open.

Click the extension icon to turn it off for a site, or to choose the maximum image width (700 / 900 (default) / 1200px / full column width).

## Behavior

| Element | How it is fitted |
|---------|------------------|
| Images, `<video>` | Width limited, aspect ratio kept |
| `iframe`, `embed` | Width and height adjusted, aspect ratio kept |
| Tables | Narrowed; if the content won't allow it, the whole table is scaled down |

When a table row holds several large images, the whole table is scaled. Image maps (`usemap`) have their clickable areas scaled too.

Carousels, `absolute`/`fixed` elements and tables inside horizontal scrollers are left alone.

## Limitations

CSS background images, `<canvas>` and Shadow DOM content are not handled.
Carousels are detected from class names and `transform`, so some may be missed. If a site looks broken, turn the extension off for it in the popup.

## Privacy

No network requests and no data collection. The only things stored are the list of sites you turned off and your maximum image width (`chrome.storage.sync`).

## Development

```sh
node --test
```

`test/fixtures/cases.html` shows a range of cases.
To use the extension on `file://` pages, enable **Allow access to file URLs** in the extension's details.

## License

MIT
