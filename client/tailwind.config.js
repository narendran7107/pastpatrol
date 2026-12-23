/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0f9f4',
          100: '#dcf2e4',
          200: '#bbe5cc',
          300: '#8ad1a9',
          400: '#52b480',
          500: '#2f9863',
          600: '#1f7a4e',
          700: '#18623f',
          800: '#144d33',
          900: '#0f3d28',
          950: '#092418',
        },
        leaf: {
          50: '#f2fcf5',
          100: '#e2f8e9',
          200: '#c6efd4',
          300: '#9be1b3',
          400: '#65ca89',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(9, 36, 24, 0.04), 0 6px 20px rgba(9, 36, 24, 0.05)',
        'card-hover': '0 4px 12px rgba(9, 36, 24, 0.06), 0 12px 30px rgba(9, 36, 24, 0.09)',
        glow: '0 10px 30px rgba(31, 122, 78, 0.22)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scan-line': {
          '0%': { top: '4%', opacity: '0.2' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { top: '92%', opacity: '0.2' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-in': 'fade-in 0.3s ease-out forwards',
        'scan-line': 'scan-line 2.2s ease-in-out infinite',
        float: 'float 4.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
