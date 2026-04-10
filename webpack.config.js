const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');

const isDev = process.env.NODE_ENV !== 'production';

module.exports = {
  entry: './src/index.js',

  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: isDev ? 'js/bundle.js' : 'js/bundle.[contenthash:8].js',
    clean: true,
  },

  devServer: {
    static: [
      path.resolve(__dirname, 'dist'),
      // раздаём public/ как статику — видео доступны по /videos/...
      { directory: path.resolve(__dirname, 'public'), publicPath: '/' },
    ],
    port: 3000,
    hot: true,
    // доступ из локальной сети (с телефона)
    host: '0.0.0.0',
    allowedHosts: 'all',
    open: false,
  },

  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: 'babel-loader',
      },
      {
        test: /\.scss$/,
        use: [
          isDev ? 'style-loader' : MiniCssExtractPlugin.loader,
          'css-loader',
          { loader: 'sass-loader', options: { api: 'modern' } },
        ],
      },
    ],
  },

  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
    }),
    // копируем public/ в dist/ только для продакшн-сборки
    new CopyPlugin({
      patterns: [{ from: 'public', to: '.' }],
    }),
    ...(isDev
      ? []
      : [
          new MiniCssExtractPlugin({
            filename: 'css/styles.[contenthash:8].css',
          }),
        ]),
  ],

  optimization: {
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          compress: { drop_console: !isDev },
        },
      }),
    ],
  },

  resolve: {
    extensions: ['.js'],
  },
};
