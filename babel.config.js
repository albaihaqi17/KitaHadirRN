module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // WAJIB diletakkan paling akhir agar animasi react-native-reanimated berfungsi.
    plugins: ['react-native-reanimated/plugin'],
  };
};
