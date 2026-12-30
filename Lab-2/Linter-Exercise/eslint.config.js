module.exports = [
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest"
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": "warn"
    }
  }
];
