export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../../coverage',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/'],
  moduleNameMapper: {
    '^@watch/common(|/.*)$': '<rootDir>/../../libs/common/src/$1',
    '^@watch/core(|/.*)$': '<rootDir>/../../libs/core/src/$1',
    '^@watch/database(|/.*)$': '<rootDir>/../../libs/database/src/$1',
    '^@watch/error(|/.*)$': '<rootDir>/../../libs/error/src/$1',
    '^@watch/logger(|/.*)$': '<rootDir>/../../libs/logger/src/$1',
    '^@watch/redis(|/.*)$': '<rootDir>/../../libs/redis/src/$1',
    '^@watch/kafka-core(|/.*)$': '<rootDir>/../../libs/kafka-core/src/$1',
    '^@watch/dhl-express(|/.*)$': '<rootDir>/../../libs/dhl-express/src/$1',
  },
};
