import type { ThemeConfig } from 'antd';

export const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: '#00a33b',
    colorSuccess: '#00a33b',
    colorWarning: '#fa8c16',
    colorError: '#f5222d',
    colorInfo: '#1677ff',

    fontFamily: `-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
      "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif`,
    fontSize: 14,
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,

    colorBgContainer: '#ffffff',
    colorBgLayout: '#f5f5f5',
    colorBorder: '#e8e8e8',
    colorText: '#262626',
    colorTextSecondary: '#595959',
    colorTextTertiary: '#8c8c8c',

    paddingContentHorizontal: 16,
    paddingContentVertical: 12,
    controlHeight: 36,
    lineHeight: 1.5,
  },
  components: {
    Button: {
      borderRadius: 6,
      controlHeight: 36,
      paddingContentHorizontal: 16,
    },
    Card: {
      borderRadiusLG: 8,
      paddingLG: 16,
    },
    Input: {
      borderRadius: 6,
      controlHeight: 36,
    },
    Tag: {
      borderRadiusSM: 4,
    },
    Modal: {
      borderRadiusLG: 12,
    },
  },
};
