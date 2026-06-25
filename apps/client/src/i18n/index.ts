import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';

// i18n: pt-BR é o padrão. Adicione pt-PT / es seguindo o mesmo formato.
// Todo texto novo de UI deve entrar em TODOS os arquivos de locale.
i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    en: { translation: en },
  },
  lng: localStorage.getItem('lang') || 'pt-BR',
  fallbackLng: 'pt-BR',
  interpolation: { escapeValue: false },
});

export default i18n;
