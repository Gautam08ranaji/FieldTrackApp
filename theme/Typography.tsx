import { StyleSheet } from 'react-native';

import colors from './Colors';

const typography = StyleSheet.create({
  subtext: {
    fontSize: 15,
    color: colors.white,
    fontFamily: 'Barlow',
  },
  subtextBlack: {
    fontSize: 13,
    color: colors.black,
    fontFamily: 'Barlow',
  },
  subtextBlackBold: {
    fontSize: 13,
    color: colors.black,
    fontFamily: 'BarlowSemiBold',
  },
  heading: {
    fontSize: 24,
    color: colors.black,
    fontFamily: 'BarlowBold',
  },
  headerTitle: {
    fontSize: 22,
    color: colors.black,
    fontFamily: 'BarlowBold',
  },
  headerTitleGreen: {
    fontSize: 22,
    color: colors.success,
    fontFamily: 'BarlowSemiBold',
  },
  headerTitleRed: {
    fontSize: 22,
    color: colors.error,
    fontFamily: 'BarlowSemiBold',
  },
  subheading: {
    fontSize: 20,
    color: colors.black,
    fontFamily: 'Barlow',
  },
  subheadingBold: {
    fontSize: 20,
    color: colors.black,
    fontFamily: 'BarlowSemiBold',
  },
  nameText: {
    fontSize: 20,
    color: colors.white,
    fontFamily: 'Barlow',
  },
  nameTextBold: {
    fontSize: 20,
    color: colors.white,
    fontFamily: 'BarlowSemiBold',
  },
  title: {
    fontSize: 24,
    color: colors.black,
    fontFamily: 'Barlow',
  },
  label: {
    color: colors.black,
    fontSize: 16,
    fontFamily: 'BarlowSemiBold',
  },
 
  labelSmall: {
    color: colors.black,
    fontSize: 14,
    fontFamily: 'BarlowSemiBold',
  },
  labelBold: {
    color: colors.black,
    fontSize: 16,
    fontFamily: 'BarlowBold',
  },
  labelPrimary: {
    color: colors.primary,
    fontSize: 16,
    fontFamily: 'BarlowSemiBold',
  },
  labelBig: {
    color: colors.black,
    fontSize: 18,
    fontFamily: 'BarlowSemiBold',
  },
  labelWhite: {
    color: colors.white,
    fontSize: 12,
    fontFamily: 'BarlowSemiBold',
  },
  labelLink: {
    color: colors.link,
    fontSize: 14,
    fontFamily: 'BarlowSemiBold',
  },
  thinLabel: {
    color: colors.black,
    fontSize: 16,
    fontFamily: 'Barlow',
  },
  labelMedium: {
    color: colors.black,
    fontSize: 16,
    fontFamily: 'BarlowMedium',
  },
  thinLabelSmall: {
    color: colors.black,
    fontSize: 14,
    fontFamily: 'Barlow',
  },
  thinLabelBlue: {
    color: colors.primary,
    fontSize: 16,
    fontFamily: 'Barlow',
  },
  labelRed: {
    color: colors.error,
    fontSize: 16,
    fontFamily: 'BarlowSemiBold',
  },
  blueLinks: {
    color: colors.primary,
    fontSize: 13,
    fontFamily: 'BarlowBold',
    textDecorationLine: 'underline',
  },
  grayRegular: {
    color: colors.darkgray,
    fontFamily: 'BarlowMedium',
    fontSize: 13,
  },

  graySubtext: {
    color: colors.darkgray,
    fontSize: 14,
    fontFamily: 'Barlow',
    
  },
});

export default typography;
