export default {
  plugins: {
    tailwindcss: {},
    // Preserve native feature queries. Autoprefixer 10.4 misparses selector(::picker(select)).
    autoprefixer: { supports: false },
  },
};
