export enum TypeAds {
  HOME = 'home',
  JOURNAL = 'journal',
}

const DEFAULT_MAX_ADS_HOME = 3;
const DEFAULT_MAX_ADS_JOURNAL = 5;

export type AdsMaxNumberType = Record<TypeAds, number>;

export const adsMaxNumber: AdsMaxNumberType = {
  [TypeAds.HOME]: DEFAULT_MAX_ADS_HOME,
  [TypeAds.JOURNAL]: DEFAULT_MAX_ADS_JOURNAL,
};
