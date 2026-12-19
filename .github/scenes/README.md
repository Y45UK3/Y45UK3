# Profile scenes

`main.js` holds the three.js scenes shown on the profile. To change one, edit it and then:

1. `npm i three esbuild opentype.js@1.3.4`
2. In `node_modules/three/examples/jsm/loaders/TTFLoader.js`, import `opentype.js` instead of the CDN URL.
3. `npx esbuild main.js --bundle --minify --outfile=b.js`
4. `pip install playwright pillow && playwright install chromium`
5. `python3 enc.py hero` (or `path`, `projects`, `btn-portfolio`, `btn-linkedin`, `btn-discord`)

Fonts: Anybody and Inter, both under the SIL Open Font License.
