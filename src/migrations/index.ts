import * as migration_20261218_093722_inicial from './20261218_093722_inicial';

export const migrations = [
  {
    up: migration_20261218_093722_inicial.up,
    down: migration_20261218_093722_inicial.down,
    name: '20261218_093722_inicial'
  },
];
