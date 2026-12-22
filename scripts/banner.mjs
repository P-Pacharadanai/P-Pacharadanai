// node scripts/banner.mjs <output-directory> [ISO timestamp for a local preview]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', hourCycle: 'h23' })

function sceneAt(date) {
  const hour = Number(time.format(date))
  if (hour < 6 || hour >= 19) return 'night'
  if (hour < 12) return 'morning'
  if (hour < 17) return 'day'
  return 'sunset'
}

// The two sunset SVGs are the source artwork. Map their shared palette in a
// single pass so a new colour can never be matched and replaced a second time.
const colors = [
  // Sunset   Morning   Day       Night
  // Sky, horizon glow, halo and disc
  ['101331', '44488b', '1675c0', '060e26'],
  ['282468', '737ccc', '40a1e3', '101e49'],
  ['5946a6', 'f19caa', '82d5fa', '193775'],
  ['cb699d', 'ffce9c', 'b3ecfc', '3b4b94'],
  ['ff997d', 'ffebad', 'ddf8f9', '67468e'],
  ['ffbf86', 'fff2cc', 'fff3d3', 'aa648f'],
  ['fff086', 'fffac9', 'f0ffff', '7195d3'],
  ['ffac56', 'ffe591', 'd8f4ff', '4365ac'],
  ['fa686d', 'ffb99b', '9cdffe', '243f89'],
  ['d34988', 'f483a6', '7fc8fd', '1a347b'],
  ['fff2b1', 'ffffdf', 'fffff2', 'bbf4ff'],
  ['ffe794', 'fff2b3', 'fffdd4', '87cdff'],
  ['ffbc6f', 'ffe39c', 'daffff', '4a97ff'],
  ['ffb364', 'ffd59e', 'd8fbff', '4a97ff'],
  ['fffce3', 'fffcef', 'fffffd', 'fffbed'],
  ['fff5c5', 'fffcd8', 'fffbd4', 'e4f5ff'],
  ['ffd478', 'ffefa9', 'ffe497', '9ec9fb'],
  // Clouds and the skyline in the distance
  ['69479f', 'edb0c3', 'f5ffff', '24396f'],
  ['9361b1', 'ffdabf', 'd1ecff', '324b8b'],
  ['bd6caf', 'ffe4cc', 'b0daf5', '44529b'],
  ['7d4d9d', 'fcb3ae', 'f8ffff', '20376d'],
  ['ae60a0', 'ffd8b0', 'd1ecff', '2c4c88'],
  ['f7869b', 'ffead0', 'b1e1fa', '3b559b'],
  ['4a3586', 'ce95b5', 'f5ffff', '172b60'],
  ['7550a4', 'f7bcca', 'c2e7fe', '253b75'],
  ['975baf', 'ffd3b8', 'a4d7f8', '36538d'],
  ['aa5a9c', 'ffb6a5', 'faffff', '2c427c'],
  ['ea7995', 'ffd8bd', 'd7f1ff', '4260a2'],
  ['ffa889', 'ffedbf', 'aadaf5', '46569e'],
  ['80509d', 'eb9ea7', 'effcff', '2a3a75'],
  ['c56798', 'ffb5b2', 'ceeaff', '405599'],
  ['f68094', 'ffcfad', 'bbdef8', '585da5'],
  ['f78d85', 'ffceaf', 'f4ffff', '2b4886'],
  ['ffa584', 'ffdfaf', 'bdeaff', '344d89'],
  ['ffbe8b', 'ffebbd', 'b0e1fa', '4863ae'],
  ['e47485', 'ffbb9a', 'f7ffff', '375897'],
  ['ff937d', 'ffc8ab', 'cfedff', '4862a2'],
  ['ffbe87', 'ffefc5', 'b1e2fa', '536cb3'],
  ['ffbd7d', 'ffdc9e', 'ddf6ff', '425e9b'],
  ['ffb36d', 'ffcf89', 'c3eaff', '5663a8'],
  ['773c57', '915469', '29588c', '263b74'],
  ['ed8175', 'e5978b', '94c3dc', '4b4a95'],
  ['cb627e', 'c58096', '6ca5ce', '333575'],
  // Buildings and window lights
  ['bf5b7b', 'c48092', '77aed2', '273c78'],
  ['ad5481', 'b77296', '669bc4', '29326b'],
  ['a35083', 'a46da1', '6595c8', '252b61'],
  ['9a4980', 'a36691', '5f96bd', '2c3474'],
  ['af577e', 'a8668d', '74abc8', '253569'],
  ['ee8584', 'ffcdab', 'b5e1ef', '749aff'],
  ['fd9b79', 'ffdda8', 'daefff', 'ffbf7b'],
  ['b65991', 'd0879a', '7ab7d2', '4960b4'],
  ['e8798a', 'f4b3a9', 'b0d4e5', '82caff'],
  ['ffb781', 'ffc29d', 'dffafa', 'ffd78e'],
  ['814482', '906597', '467fab', '232656'],
  ['7b427f', '895286', '4f87a9', '202556'],
  ['713875', '77588a', '4f80a5', '1e2852'],
  ['522e73', '634a84', '3a709c', '1e2550'],
  ['51377b', '644f91', '376e9c', '232b61'],
  ['492f70', '544878', '35618e', '182253'],
  ['2b2356', '383461', '215078', '141c41'],
  ['584791', '725698', '4785ad', '4861bc'],
  ['9e78bf', 'aa79ac', '93c9ee', '95dcff'],
  ['ff9e76', 'ffc29d', '98d8f4', 'ffa376'],
  ['fbbe90', 'ffdfae', 'e5f6ff', 'ffe795'],
  ['8c598e', 'a97890', '5995bd', '5765b5'],
  ['171634', '252044', '163556', '101634'],
  ['161636', '302246', '1a3e62', '10193e'],
  ['503264', '79587d', '4482ac', '2c4081'],
  ['ac6596', 'cc788a', '83b9d8', '6286ec'],
  ['ffc27d', 'ffc27d', 'c8eaff', 'ffe08b'],
  ['7566a1', '8c729b', '5d99c7', '5477be'],
  ['0a0d24', '18142d', '0b213e', '070b20'],
  ['4b2756', '683459', '274369', '181d48'],
  ['191636', '322142', '142d50', '090f2b'],
  ['7c4164', '914663', '3f6e94', '485caa'],
  ['ffd99c', 'ffe39a', 'e1faff', 'fff2b0'],
  // River, reflected light and ripples
  ['fab186', 'ffd18f', 'a9f5fe', '5882dc'],
  ['ab5c9f', 'e59298', '4bb9de', '345caa'],
  ['594391', '9969a4', '2388bd', '243d8d'],
  ['202051', '423264', '174b87', '12194c'],
  ['2e226b', '6b4588', '22659f', '172269'],
  ['372679', '70538d', '328ec1', '293c9b'],
  ['462476', '88528b', '2e81be', '233588'],
  ['241959', '51346c', '125285', '101843'],
  ['754c9c', 'a4609b', '59c3eb', '2248a2'],
  ['bd6397', 'ec8c88', '2396c1', '4770d3'],
  ['f5757c', 'f59a87', '64ddec', '6695e7'],
  ['ffbc77', 'ffd287', 'bbfcff', '9dcfff'],
  ['9253a0', 'b472a0', '2481ac', '3653b2'],
  ['fd8a71', 'ffb276', '8cebf7', '6385da'],
  ['ffd883', 'fff4bb', 'ecffff', 'c1edff'],
  ['fdab76', 'ffc294', '8ee4ff', '8ec6ff'],
  ['ffa970', 'ffcd83', 'a0edff', '83c8ff'],
  ['ffe59c', 'fffbcf', 'ffffff', 'd7f8ff'],
  // Mobile title, terminal prompt and cursor
  ['171638', '392e62', '153f69', '0a1230'],
  ['ffb084', 'ffcc9c', 'adf4ff', '9fe5ff'],
  ['ff986e', 'ffbc83', '7ae8ff', '8bceff'],
  ['ffad7e', 'ffc497', '8ce9ff', '91bdf8'],
]

const scenes = {
  morning: { column: 1, label: 'at sunrise', y: 132, scale: .86 },
  day: { column: 2, label: 'at midday', y: 47, scale: .54 },
  night: { column: 3, label: 'under the moon', y: 62, scale: .59 },
}

const moon = `
  <path fill="#8eafde" opacity=".4" d="M445 95h5v-3h8v3h3v7h-3v4h-9v-3h-4zM439 108h5v5h-5zM483 126h4v-4h7v3h4v6h-3v4h-9v-3h-3zM464 140h8v4h-8zM488 95h6v5h-6z"/>
  <path fill="#f5fcff" opacity=".6" d="M446 103h3v3h9v2h-10v-2h-2zM484 132h3v3h8v2h-9v-2h-2zM466 144h5v2h-5z"/>`

const clouds = `
  <path fill="#f8ffff" d="M315 48h12v-4h9v-3h5v-6h4v-4h8v-3h14v3h7v4h4v6h8v-3h11v3h4v4h5v4h12v3H315zM507 29h15v-4h6v-4h5v-2h7v-5h4v-3h12v3h5v5h3v3h13v4h9v4h-79z"/>
  <path fill="#c7eaff" d="M308 52h112v2H308zM332 50h34v2h-34zM379 48h23v4h-27v-2h4zM355 57h38v1h-38zM513 30h80v2h-80zM531 27h36v3h-36zM562 35h16v1h-16z"/>`

function render(svg, scene, mobile) {
  if (scene === 'sunset') return svg
  const { column, label, y, scale } = scenes[scene]
  const palette = new Map(colors.map(row => [row[0], row[column]]))
  // Keep the disc over the river, below the title fade on narrow screens.
  const height = mobile ? Math.max(72, y) : y
  const position = `translate(470 ${height}) scale(${scale}) translate(-470 -116)`
  const hidden = scene === 'night' ? 'birds' : 'night-sky'
  return svg
    .replace('at sunset', label)
    .replace(/#([0-9a-f]{6})\b/g, (hex, key) => palette.has(key) ? '#' + palette.get(key) : hex)
    .replace('<g id="sun">', () =>
      (scene === 'day' ? clouds : '') + `<g id="sun" transform="${position}">`)
    .replace(/<path fill="url\(#orb\)"[^>]+\/>/, disc => disc + (scene === 'night' ? moon : ''))
    .replace(`<g id="${hidden}">`, `<g id="${hidden}" display="none">`)
}

const [, , output, previewTime] = process.argv
if (!output) throw new Error('Specify a banner output directory.')
const scene = sceneAt(previewTime ? new Date(previewTime) : new Date())
mkdirSync(output, { recursive: true })
for (const suffix of ['', '-mobile']) {
  const input = new URL(`../assets/sunset${suffix}.svg`, import.meta.url)
  const svg = render(readFileSync(input, 'utf8'), scene, suffix === '-mobile')
  writeFileSync(join(output, `banner${suffix}.svg`), svg)
}
console.log(scene)
