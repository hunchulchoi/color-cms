import * as migration_20261003_094638_init from './20261003_094638_init';

export const migrations = [
  {
    up: migration_20261003_094638_init.up,
    down: migration_20261003_094638_init.down,
    name: '20261003_094638_init'
  },
];
