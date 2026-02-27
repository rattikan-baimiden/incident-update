module.exports = {
  resolve: {
    fallback: {
      path: require.resolve("path-browserify"),
      crypto: require.resolve("crypto-browserify"),
      util: require.resolve("util/"),
      os: require.resolve("os-browserify/browser"),
      fs: false, // Disable fs in browser environment
      zlib: require.resolve("browserify-zlib"),
      http: require.resolve("stream-http"),
      https: require.resolve("https-browserify"),
      assert: require.resolve("assert/"),
    },
  },
};
