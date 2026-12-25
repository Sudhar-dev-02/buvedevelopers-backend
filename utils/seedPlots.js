import Plot from '../models/Plot.js'

const A_AREAS = [
  960, 960, 1200, 1200, 1200, 1200, 1607.5, 1337.5, 1100, 1260, 1200, 1470, 960,
  960, 1200, 1260, 1100, 1100, 1337.5, 1607.5, 1320, 1320, 1200, 1200, 1530,
  1427.2, 1280, 1280, 1408, 1408, 1395.5, 1050, 1050, 1087.5, 1344, 1280, 1280,
  1280, 1376,
]

const B_AREAS = [
  2796, 1942.5, 1978.5, 2950, 3000, 3000, 4000, 3500, 3000, 3000, 3000, 3200,
  2185.5, 2202, 2220, 1528,
]

function buildInitialPlots() {
  const list = []
  const add = (n, face, width, length, group = 'A') => {
    const plotId = group + n
    const area = (group === 'A' ? A_AREAS : B_AREAS)[n - 1]
    const road =
      group === 'B'
        ? face.length > 1
          ? 'H30'
          : 'H'
        : face.length > 1
          ? '24 & 30'
          : face === 'E'
            ? '30'
            : '24'

    list.push({
      plotId,
      n,
      group,
      area,
      face,
      width,
      length,
      road,
      status: 'available',
      water: null,
      solar: null,
    })
  }

  const row = (d, widths, start, dir, face, corner) => {
    for (const [i, w] of widths.entries()) {
      const f = i === 0 && corner ? corner : face
      add(start + i * dir, f, w, d)
    }
  }

  row(60, [27, 20, 20, 20, 20, 16, 16], 7, -1, 'N', 'NW')
  row(60, [20, 21], 11, -1, 'N')
  add(12, 'N', '17–32', 60, 'A')
  row(60, [16, 16, 20, 21], 13, 1, 'S')

  for (let i = 0; i < 8; i++) {
    const w = [27, 22, 22, 22, 27, 22, 21, 21][i]
    const f = ['NE', 'E', 'E', 'E', 'SE', 'NE', 'E', 'E'][i]
    add([8, 9, 17, 18, 19, 34, 33, 32][i], f, w, 50)
  }

  row(60, [27, 22, 22, 20, 20], 20, 1, 'S', 'SW')
  add(25, 'S', '20–31', 60)
  row(64, [22, 22, 22, 20, 20], 31, -1, 'N', 'NW')
  add(26, 'N', '21–23.6', 64)
  row(64, [20, 20, 20, 21], 38, -1, 'N')
  add(39, 'N', '17–26', 64, 'A')

  const front = (n, w, l) => add(n, n === 7 ? 'SW' : n === 8 ? 'SE' : 'S', w, l, 'B')
  for (const [i, w] of [40, 30, 30, 29.5].entries()) {
    front(7 - i, i === 3 ? '29′ 5″' : w, 100)
  }
  front(3, 30, '66′ 5″')
  front(2, 30, '65′ 4″–66′ 5″')
  front(1, '21′ 9″–59′ 4″', '65′ 4″ / 72′ 2″')

  for (const [i, w] of [35, 30, 30, 30, 32].entries()) {
    front(8 + i, w, 100)
  }
  for (const [i, w] of [30, 30, 30, 20.42].entries()) {
    front(13 + i, i === 3 ? '20′ 5″' : w, ['73′ 1″', '73′ 7″', '74′ 3″', '74′ 8″'][i])
  }

  list.sort((a, b) => a.group.localeCompare(b.group) || a.n - b.n)
  return list
}

export async function ensurePlotsSeeded() {
  const count = await Plot.countDocuments()
  if (count >= 55) return

  const initialPlots = buildInitialPlots()
  const ops = initialPlots.map(plot => ({
    updateOne: {
      filter: { plotId: plot.plotId },
      update: { $setOnInsert: plot },
      upsert: true,
    },
  }))

  await Plot.bulkWrite(ops)
  console.log(`Seeded ${initialPlots.length} plots into MongoDB`)
}

