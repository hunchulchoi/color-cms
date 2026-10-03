import * as migration_20261003_094638_init from './20261003_094638_init'
import * as migration_20261003_130952_visual_page_editor from './20261003_130952_visual_page_editor'

export const migrations = [
  {
    up: migration_20261003_094638_init.up,
    down: migration_20261003_094638_init.down,
    name: '20261003_094638_init',
  },
  {
    up: migration_20261003_130952_visual_page_editor.up,
    down: migration_20261003_130952_visual_page_editor.down,
    name: '20261003_130952_visual_page_editor',
  },
]
