import { scores } from '@/demo/charts'
import { Spider } from '@/ui/charts/spider'
import { flag, type Page } from '../types'

const glazed = { key: 'glazed', name: 'Glazed tile', colour: 'var(--chart-1)' }
const stone = { key: 'stone', name: 'Stoneware tile', colour: 'var(--chart-2)' }

export const page: Page = {
  when: 'Use it to compare two or three things over five to eight scores on the same scale. People read the shape, so keep the order of the scores the same everywhere.',
  bench: {
    controls: [flag('second', 'Compare with stoneware', true)],
    show: (v) => <Spider label="Tiles tested in the workshop" data={scores} x="score" most={10} series={v.second ? [glazed, stone] : [glazed]} />,
    code: (v) => `<Spider\n  label="Tiles tested in the workshop"\n  data={scores}\n  x="score"\n  most={10}\n  series={[\n    { key: 'glazed', name: 'Glazed tile' },${v.second ? "\n    { key: 'stone', name: 'Stoneware tile' }," : ''}\n  ]}\n/>`,
  },
  examples: [],
  options: [['data, x', 'One row for each score, and which value names it.'], ['series', 'The things to compare.'], ['most', 'The best possible score.']],
}
