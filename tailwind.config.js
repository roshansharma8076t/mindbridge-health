/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        mb: {
          50: '#effcf8', 100: '#d9f7ef', 200: '#b2edde', 300: '#7ddeca',
          400: '#42c8ae', 500: '#16a58e', 600: '#108575', 700: '#0f6b60',
          800: '#10544d', 900: '#104740'
        },
        navy: '#16344a',
      },
      boxShadow: {
        soft: '0 16px 40px rgba(22, 52, 74, 0.08)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
