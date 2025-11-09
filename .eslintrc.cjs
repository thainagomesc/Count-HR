module.exports = {
  root: true,
  env: {
    browser: true,
    es2020: true,
  },
  extends: ['react-app', 'react-app/jest'],
  rules: {
    'react/react-in-jsx-scope': 'off',
  },
};
