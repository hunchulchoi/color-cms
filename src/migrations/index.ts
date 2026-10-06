import * as migration_20261003_094638_init from './20261003_094638_init'
import * as migration_20261003_130952_visual_page_editor from './20261003_130952_visual_page_editor'
import * as migration_20261006_023152_cms_page_types from './20261006_023152_cms_page_types'
import * as migration_20261006_024309_cms_featured_image from './20261006_024309_cms_featured_image'
import * as migration_20261006_031015_cms_site_settings from './20261006_031015_cms_site_settings'
import * as migration_20261006_031727_cms_navigation from './20261006_031727_cms_navigation'
import * as migration_20261006_032237_cms_footer_settings from './20261006_032237_cms_footer_settings'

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
  {
    up: migration_20261006_023152_cms_page_types.up,
    down: migration_20261006_023152_cms_page_types.down,
    name: '20261006_023152_cms_page_types',
  },
  {
    up: migration_20261006_024309_cms_featured_image.up,
    down: migration_20261006_024309_cms_featured_image.down,
    name: '20261006_024309_cms_featured_image',
  },
  {
    up: migration_20261006_031015_cms_site_settings.up,
    down: migration_20261006_031015_cms_site_settings.down,
    name: '20261006_031015_cms_site_settings',
  },
  {
    up: migration_20261006_031727_cms_navigation.up,
    down: migration_20261006_031727_cms_navigation.down,
    name: '20261006_031727_cms_navigation',
  },
  {
    up: migration_20261006_032237_cms_footer_settings.up,
    down: migration_20261006_032237_cms_footer_settings.down,
    name: '20261006_032237_cms_footer_settings',
  },
]
