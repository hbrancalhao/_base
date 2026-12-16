import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * Este template NÃO tem tema de marca. `primary` e `surface` apontam para a
 * mesma escala acromática (`neutral`) de propósito: nenhuma cor aqui é
 * identidade de produto. Ao derivar um projeto, troque `brandPalette` pela
 * cor-âncora do produto (misturada em OKLCH) e atualize o front matter do
 * DESIGN.md no mesmo commit. `neutralSurface` é independente: trocar a marca
 * não tinge fundos, bordas nem textos. Publicar com este placeholder viola P13.
 */
const brandPalette = {
  50: '{neutral.50}',
  100: '{neutral.100}',
  200: '{neutral.200}',
  300: '{neutral.300}',
  400: '{neutral.400}',
  500: '{neutral.500}',
  600: '{neutral.600}',
  700: '{neutral.700}',
  800: '{neutral.800}',
  900: '{neutral.900}',
  950: '{neutral.950}',
};

const neutralSurface = {
  0: '#ffffff',
  50: '{neutral.50}',
  100: '{neutral.100}',
  200: '{neutral.200}',
  300: '{neutral.300}',
  400: '{neutral.400}',
  500: '{neutral.500}',
  600: '{neutral.600}',
  700: '{neutral.700}',
  800: '{neutral.800}',
  900: '{neutral.900}',
  950: '{neutral.950}',
};

const ThemePreset = definePreset(Aura, {
  semantic: {
    primary: brandPalette,
    focusRing: {
      width: '2px',
    },
    colorScheme: {
      light: {
        surface: neutralSurface,
        primary: {
          color: '{primary.900}',
          contrastColor: '#ffffff',
          hoverColor: '{primary.800}',
          activeColor: '{primary.700}',
        },
        highlight: {
          background: '{primary.100}',
          focusBackground: '{primary.200}',
          color: '{primary.900}',
          focusColor: '{primary.950}',
        },
      },
      dark: {
        surface: neutralSurface,
        primary: {
          color: '{primary.100}',
          contrastColor: '{primary.950}',
          hoverColor: '{primary.200}',
          activeColor: '{primary.300}',
        },
        highlight: {
          background: 'color-mix(in srgb, {primary.400}, transparent 84%)',
          focusBackground: 'color-mix(in srgb, {primary.400}, transparent 76%)',
          color: 'rgba(255,255,255,.87)',
          focusColor: 'rgba(255,255,255,.87)',
        },
      },
    },
  },
  components: {
    button: {
      colorScheme: {
        light: {
          root: {
            danger: {
              background: '{red.600}',
              hoverBackground: '{red.700}',
              activeBackground: '{red.800}',
              borderColor: '{red.600}',
              hoverBorderColor: '{red.700}',
              activeBorderColor: '{red.800}',
              focusRing: { color: '{red.600}' },
            },
          },
          outlined: {
            danger: { color: '{red.700}' },
          },
          text: {
            danger: { color: '{red.700}' },
          },
        },
      },
    },
  },
});

export default {
  preset: ThemePreset,
  options: {
    darkModeSelector: '.p-dark',
  },
};
